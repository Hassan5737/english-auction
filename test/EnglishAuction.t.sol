// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import "forge-std/Test.sol";
import "../src/EnglishAuction.sol";

contract MockERC721 is IERC721 {
    mapping(uint256 => address) public ownerOf;
    mapping(uint256 => address) public getApproved;
    mapping(address => mapping(address => bool)) public isApprovedForAll;

    bool public revertOnSafeTransfer;

    function mint(address to, uint256 tokenId) external {
        ownerOf[tokenId] = to;
    }

    function setRevertOnSafeTransfer(bool _shouldRevert) external {
        revertOnSafeTransfer = _shouldRevert;
    }

    function approve(address to, uint256 tokenId) external {
        require(ownerOf[tokenId] == msg.sender, "not owner");
        getApproved[tokenId] = to;
    }

    function setApprovalForAll(address operator, bool approved) external {
        isApprovedForAll[msg.sender][operator] = approved;
    }

    function transferFrom(address from, address to, uint256 tokenId) external override {
        require(ownerOf[tokenId] == from, "wrong from");
        require(
            msg.sender == from ||
            msg.sender == getApproved[tokenId] ||
            isApprovedForAll[from][msg.sender],
            "not authorized"
        );
        ownerOf[tokenId] = to;
        getApproved[tokenId] = address(0);
    }

    function safeTransferFrom(address from, address to, uint256 tokenId) external override {
        require(!revertOnSafeTransfer, "safeTransfer failed");
        require(ownerOf[tokenId] == from, "wrong from");
        require(
            msg.sender == from ||
            msg.sender == getApproved[tokenId] ||
            isApprovedForAll[from][msg.sender],
            "not authorized"
        );
        ownerOf[tokenId] = to;
        getApproved[tokenId] = address(0);
    }
}

contract RevertingReceiver {
    receive() external payable {
        revert("ETH rejected");
    }
}

contract EnglishAuctionTest is Test {
    EnglishAuction public auction;
    MockERC721 public nft;

    address public seller = makeAddr("seller");
    address public bidder1 = makeAddr("bidder1");
    address public bidder2 = makeAddr("bidder2");
    address public otherUser = makeAddr("otherUser");

    uint256 public constant NFT_ID = 1;
    uint256 public constant STARTING_BID = 1 ether;
    uint256 public constant AUCTION_DURATION = 7 days;

    event Start();
    event Bid(address indexed sender, uint256 amount);
    event Withdraw(address indexed bidder, uint256 amount);
    event End(address winner, uint256 amount);

    function setUp() public {
        nft = new MockERC721();
        nft.mint(seller, NFT_ID);

        vm.prank(seller);
        auction = new EnglishAuction(address(nft), NFT_ID, STARTING_BID);

        vm.deal(bidder1, 20 ether);
        vm.deal(bidder2, 20 ether);
        vm.deal(otherUser, 20 ether);
    }

    function _startAuction() internal {
        vm.startPrank(seller);
        nft.approve(address(auction), NFT_ID);
        auction.start();
        vm.stopPrank();
    }

    function test_Constructor_SetsStateCorrectly() public view {
        assertEq(address(auction.nft()), address(nft));
        assertEq(auction.nftId(), NFT_ID);
        assertEq(auction.seller(), seller);
        assertEq(auction.highestBid(), STARTING_BID);
        assertEq(auction.highestBidder(), address(0));
        assertFalse(auction.started());
        assertFalse(auction.ended());
    }

    function test_Start_Success() public {
        vm.startPrank(seller);
        nft.approve(address(auction), NFT_ID);

        vm.expectEmit(true, true, true, true);
        emit Start();

        uint256 expectedEndAt = block.timestamp + AUCTION_DURATION;
        auction.start();
        vm.stopPrank();

        assertTrue(auction.started());
        assertEq(auction.endAt(), expectedEndAt);
        assertEq(nft.ownerOf(NFT_ID), address(auction));
    }

    function test_Start_SuccessWithOperatorApproval() public {
        vm.startPrank(seller);
        nft.setApprovalForAll(address(auction), true);
        auction.start();
        vm.stopPrank();

        assertTrue(auction.started());
        assertEq(nft.ownerOf(NFT_ID), address(auction));
    }

    function test_Start_RevertIfNotSeller() public {
        vm.prank(otherUser);
        vm.expectRevert(bytes("not seller"));
        auction.start();
    }

    function test_Start_RevertIfAlreadyStarted() public {
        _startAuction();

        vm.prank(seller);
        vm.expectRevert(bytes("started"));
        auction.start();
    }

    function test_Start_RevertIfNotApproved() public {
        vm.prank(seller);
        vm.expectRevert(bytes("not authorized"));
        auction.start();
    }

    function test_Mock_ApproveAndTransferBranches() public {
        vm.prank(otherUser);
        vm.expectRevert(bytes("not owner"));
        nft.approve(bidder1, NFT_ID);

        vm.prank(seller);
        nft.approve(bidder1, NFT_ID);

        vm.prank(bidder1);
        nft.transferFrom(seller, bidder1, NFT_ID);
        assertEq(nft.ownerOf(NFT_ID), bidder1);

        vm.expectRevert(bytes("wrong from"));
        nft.transferFrom(seller, bidder2, NFT_ID);

        vm.expectRevert(bytes("wrong from"));
        nft.safeTransferFrom(seller, bidder2, NFT_ID);

        vm.prank(otherUser);
        vm.expectRevert(bytes("not authorized"));
        nft.transferFrom(bidder1, otherUser, NFT_ID);

        vm.prank(otherUser);
        vm.expectRevert(bytes("not authorized"));
        nft.safeTransferFrom(bidder1, otherUser, NFT_ID);

        nft.setRevertOnSafeTransfer(true);
        vm.prank(bidder1);
        vm.expectRevert(bytes("safeTransfer failed"));
        nft.safeTransferFrom(bidder1, seller, NFT_ID);

        nft.setRevertOnSafeTransfer(false);
        vm.prank(bidder1);
        nft.safeTransferFrom(bidder1, seller, NFT_ID);
        assertEq(nft.ownerOf(NFT_ID), seller);
    }

    function test_Bid_FirstBidSuccess() public {
        _startAuction();

        uint256 bidAmount = 2 ether;
        vm.prank(bidder1);
        vm.expectEmit(true, false, false, true);
        emit Bid(bidder1, bidAmount);

        auction.bid{value: bidAmount}();

        assertEq(auction.highestBidder(), bidder1);
        assertEq(auction.highestBid(), bidAmount);
        assertEq(auction.bids(bidder1), 0);
        assertEq(address(auction).balance, bidAmount);
    }

    function test_Bid_MultipleBidsUpdatesPreviousHighestBidderBalance() public {
        _startAuction();

        vm.prank(bidder1);
        auction.bid{value: 2 ether}();

        vm.prank(bidder2);
        auction.bid{value: 3 ether}();

        assertEq(auction.highestBidder(), bidder2);
        assertEq(auction.highestBid(), 3 ether);
        assertEq(auction.bids(bidder1), 2 ether);
        assertEq(auction.bids(bidder2), 0);
        assertEq(address(auction).balance, 5 ether);
    }

    function test_Bid_RevertIfNotStarted() public {
        vm.prank(bidder1);
        vm.expectRevert(bytes("not started"));
        auction.bid{value: 2 ether}();
    }

    function test_Bid_RevertIfAuctionEndedByTime() public {
        _startAuction();

        vm.warp(block.timestamp + AUCTION_DURATION);

        vm.prank(bidder1);
        vm.expectRevert(bytes("ended"));
        auction.bid{value: 2 ether}();
    }

    function test_Bid_RevertIfValueEqualOrLessThanHighestBid() public {
        _startAuction();

        vm.prank(bidder1);
        vm.expectRevert(bytes("value < highest"));
        auction.bid{value: STARTING_BID}();

        vm.prank(bidder1);
        vm.expectRevert(bytes("value < highest"));
        auction.bid{value: 0.5 ether}();
    }

    function test_Withdraw_Success() public {
        _startAuction();

        vm.prank(bidder1);
        auction.bid{value: 2 ether}();

        vm.prank(bidder2);
        auction.bid{value: 3 ether}();

        uint256 bidder1BalanceBefore = bidder1.balance;

        vm.prank(bidder1);
        vm.expectEmit(true, false, false, true);
        emit Withdraw(bidder1, 2 ether);

        auction.withdraw();

        assertEq(auction.bids(bidder1), 0);
        assertEq(bidder1.balance, bidder1BalanceBefore + 2 ether);
        assertEq(address(auction).balance, 3 ether);
    }

    function test_Withdraw_ZeroBalanceDoesNothing() public {
        _startAuction();

        uint256 balanceBefore = otherUser.balance;

        vm.prank(otherUser);
        vm.expectEmit(true, false, false, true);
        emit Withdraw(otherUser, 0);

        auction.withdraw();

        assertEq(auction.bids(otherUser), 0);
        assertEq(otherUser.balance, balanceBefore);
    }

    function test_Withdraw_RevertIfTransferFails() public {
        _startAuction();

        RevertingReceiver badBidder = new RevertingReceiver();
        vm.deal(address(badBidder), 10 ether);

        vm.prank(address(badBidder));
        auction.bid{value: 2 ether}();

        vm.prank(bidder2);
        auction.bid{value: 3 ether}();

        vm.prank(address(badBidder));
        vm.expectRevert(bytes("Transfer failed"));
        auction.withdraw();
    }

    function test_End_WithWinnerTransfersNftAndFundsToSeller() public {
        _startAuction();

        vm.prank(bidder1);
        auction.bid{value: 4 ether}();

        vm.warp(block.timestamp + AUCTION_DURATION);

        uint256 sellerBalanceBefore = seller.balance;

        vm.expectEmit(true, true, true, true);
        emit End(bidder1, 4 ether);

        auction.end();

        assertTrue(auction.ended());
        assertEq(nft.ownerOf(NFT_ID), bidder1);
        assertEq(seller.balance, sellerBalanceBefore + 4 ether);
    }

    function test_End_WithoutBidsReturnsNftToSeller() public {
        _startAuction();

        vm.warp(block.timestamp + AUCTION_DURATION);

        uint256 sellerBalanceBefore = seller.balance;

        vm.expectEmit(true, true, true, true);
        emit End(address(0), STARTING_BID);

        auction.end();

        assertTrue(auction.ended());
        assertEq(nft.ownerOf(NFT_ID), seller);
        assertEq(seller.balance, sellerBalanceBefore);
    }

    function test_End_RevertIfNotStarted() public {
        vm.expectRevert(bytes("not started"));
        auction.end();
    }

    function test_End_RevertIfBeforeEndAt() public {
        _startAuction();

        vm.warp(block.timestamp + AUCTION_DURATION - 1);
        vm.expectRevert(bytes("not ended"));
        auction.end();
    }

    function test_End_RevertIfAlreadyEnded() public {
        _startAuction();
        vm.warp(block.timestamp + AUCTION_DURATION);

        auction.end();

        vm.expectRevert(bytes("ended"));
        auction.end();
    }

    function test_End_RevertIfSellerTransferFails() public {
        RevertingReceiver badSeller = new RevertingReceiver();
        nft.mint(address(badSeller), 2);

        vm.startPrank(address(badSeller));
        EnglishAuction badSellerAuction = new EnglishAuction(address(nft), 2, 1 ether);
        nft.approve(address(badSellerAuction), 2);
        badSellerAuction.start();
        vm.stopPrank();

        vm.prank(bidder1);
        badSellerAuction.bid{value: 2 ether}();

        vm.warp(block.timestamp + AUCTION_DURATION);

        vm.expectRevert(bytes("Transfer failed"));
        badSellerAuction.end();
    }

    function testFuzz_BidAndWithdraw(uint96 firstBid, uint96 secondBid) public {
        firstBid = uint96(bound(firstBid, STARTING_BID + 1, type(uint96).max - 1));
        secondBid = uint96(bound(secondBid, uint256(firstBid) + 1, type(uint96).max));

        vm.deal(bidder1, firstBid);
        vm.deal(bidder2, secondBid);

        _startAuction();

        vm.prank(bidder1);
        auction.bid{value: firstBid}();
        assertEq(auction.highestBidder(), bidder1);
        assertEq(auction.highestBid(), firstBid);

        vm.prank(bidder2);
        auction.bid{value: secondBid}();
        assertEq(auction.highestBidder(), bidder2);
        assertEq(auction.highestBid(), secondBid);
        assertEq(auction.bids(bidder1), firstBid);

        uint256 beforeBal = bidder1.balance;
        vm.prank(bidder1);
        auction.withdraw();
        assertEq(bidder1.balance, beforeBal + firstBid);
    }
}