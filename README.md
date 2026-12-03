# English Auction

<p align="center">
  A decentralized NFT auction built with Solidity and Foundry.
  <br />
  An on-chain English auction with ETH bidding, bidder refunds, and automated NFT settlement.
</p>

<p align="center">
  <a href="https://sepolia.etherscan.io/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54#code">Etherscan</a> ·
  <a href="https://eth-sepolia.blockscout.com/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54">Blockscout</a> ·
  <a href="https://repo.sourcify.dev/11155111/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54">Sourcify</a> ·
  <a href="https://github.com/Hassan5737/erc721-nft-project">Related NFT Project</a>
</p>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Live Deployment](#live-deployment)
- [Related Project: HassanNFT](#related-project-hassannft)
- [Auction Mechanism](#auction-mechanism)
- [Auction Lifecycle](#auction-lifecycle)
- [Architecture](#architecture)
- [Smart Contract Design](#smart-contract-design)
  - [State Variables](#state-variables)
  - [Constructor](#constructor)
  - [Start Auction](#start-auction)
  - [Place a Bid](#place-a-bid)
  - [Withdraw](#withdraw)
  - [End Auction](#end-auction)
  - [Events](#events)
- [Security Considerations](#security-considerations)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Build and Test](#build-and-test)
- [Test Coverage](#test-coverage)
- [Deployment](#deployment)
- [Contract Verification](#contract-verification)
- [Deployment Details](#deployment-details)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Learning Outcomes](#learning-outcomes)
- [Author](#author)

---

## Project Overview

English Auction is a Solidity-based smart contract that implements an on-chain NFT auction using Ether as the bidding currency.

The project allows an NFT owner to place an existing ERC-721 token into an auction contract, establish a starting price, and allow participants to compete by submitting increasingly higher bids.

The auction runs for a fixed period of seven days. When the deadline is reached, the contract can finalize the auction and transfer the NFT to the highest bidder.

If no bids are submitted, the NFT is returned to its original owner.

Unlike a traditional auction platform, the essential auction rules and asset custody are handled by a smart contract. Participants can inspect the contract's state and verify the transactions on the blockchain.

### Project Highlights

| Feature | Implementation |
|---|---|
| Auction Type | English Auction |
| Asset | ERC-721 NFT |
| Payment Currency | ETH |
| Auction Duration | 7 Days |
| Starting Bid | Configurable |
| Bidding | Increasing bids |
| Outbid Refunds | Withdrawable balances |
| NFT Custody | Auction smart contract |
| Settlement | On-chain |
| Network | Ethereum Sepolia |
| Testing Framework | Foundry |

## Live Deployment

The smart contract is deployed on Ethereum Sepolia.

**EnglishAuction Contract**

`0x60A26d0D8dFf09B0B911e9c02FFe25AA7C70eA54`

Explore the deployment:

- [Etherscan: Contract Overview](https://sepolia.etherscan.io/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54)
- [Etherscan: Verified Source Code](https://sepolia.etherscan.io/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54#code)
- [Blockscout: Contract Overview](https://eth-sepolia.blockscout.com/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54)
- [Sourcify: Contract Repository](https://repo.sourcify.dev/11155111/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54)

## Related Project: HassanNFT

One of the main objectives of this project was to integrate an existing NFT collection that I had previously developed.

Instead of using a completely separate NFT implementation, I connected the auction contract to my own deployed ERC-721 collection, `HassanNFT`.

This creates a practical example of smart contract interoperability: one contract manages NFT ownership and metadata, while another contract interacts with that NFT to implement an auction mechanism.

### HassanNFT Collection

| Detail | Value |
|---|---|
| Collection Name | HassanNFT |
| Symbol | HNFT |
| Standard | ERC-721 |
| Network | Ethereum Sepolia |
| Token ID Used | `0` |
| Contract Address | `0x9b3FDaEa3b4f2C4732Cb932a45ae49bDb4b6edfE |

**Explore the NFT contract:**

- [HassanNFT on Etherscan](https://sepolia.etherscan.io/address/0x9b3fdaea3b4f2c4732cb932a45ae49bdb4b6edfe)
- [HassanNFT GitHub Repository](https://github.com/Hassan5737/erc721-nft-project)

### How the Integration Works

1. The seller owns token ID `0` in the HassanNFT collection.
2. The seller approves the EnglishAuction contract to transfer that NFT.
3. The seller calls `start()`.
4. The NFT is transferred from the seller to the auction contract.
5. The auction contract holds custody of the NFT during the auction.
6. At settlement, the NFT is transferred to the winner or returned to the seller if there are no bids.

The auction contract communicates with the NFT contract through a lightweight `IERC721` interface.

This integration demonstrates how separately deployed Ethereum contracts can interact through standardized external functions.

## Auction Mechanism

### English Auction

An English auction is an ascending-price auction.

Participants submit increasingly higher bids, and the highest valid bid becomes the current winning bid.

The auction continues until its predefined deadline is reached.

In this implementation:

- The seller defines a starting bid during deployment.
- The auction becomes active when the seller calls `start()`.
- Participants submit ETH through `bid()`.
- Every new bid must exceed the current highest bid.
- Previous highest bidders receive refundable balances.
- The auction can be finalized after seven days.

### English Auction vs. Dutch Auction

| English Auction | Dutch Auction |
|---|---|
| Price increases through competitive bids | Price starts high and decreases over time |
| Participants submit higher offers | Participants accept the current price |
| Highest bidder wins | First participant to accept wins |
| Winning price is determined by the highest bid | Winning price is the accepted price |

This project focuses specifically on the English auction mechanism.

## Auction Lifecycle

The following diagram illustrates the complete auction flow.

```mermaid
flowchart TD
    A["Deploy EnglishAuction"] --> B["Seller approves NFT"]
    B --> C["Seller calls start()"]
    C --> D["NFT transferred to auction contract"]
    D --> E["Auction active for 7 days"]
    E --> F["Participants submit ETH bids"]
    F --> G{"New bid exceeds highest bid?"}
    G -->|Yes| H["Credit previous bidder's balance"]
    H --> I["Update highest bidder and bid"]
    I --> F
    G -->|No| F
    E --> J["Auction deadline reached"]
    J --> K["Call end()"]
    K --> L{"Any winning bidder?"}
    L -->|Yes| M["Transfer NFT to winner"]
    M --> N["Transfer ETH to seller"]
    L -->|No| O["Return NFT to seller"]
```

### Auction Outcomes

**Successful Auction**

When at least one valid bid exists:

- The highest bidder receives the NFT.
- The seller receives the highest bid.
- Previously outbid participants can withdraw their refundable balances.

**Auction Without Bids**

When no participant submits a valid bid:

- The seller receives the NFT back.
- No sale takes place.
- No winning proceeds are transferred.

## Architecture

The system consists of two independently deployed smart contracts.

```mermaid
flowchart TD
    Seller["Seller / NFT Owner"]
    Bidder["Auction Participants"]
    NFT["HassanNFT ERC-721 Contract"]
    Auction["EnglishAuction Contract"]
    Winner["Highest Bidder"]

    Seller -->|"Approve NFT"| NFT
    Seller -->|"start()"| Auction
    NFT -->|"transferFrom()"| Auction
    Bidder -->|"ETH bid()"| Auction
    Auction -->|"Refundable balances"| Bidder
    Auction -->|"safeTransferFrom()"| Winner
    Auction -->|"Winning ETH"| Seller
    Auction -->|"Return NFT if no bids"| Seller
```

### Contract Responsibilities

| Contract | Responsibility |
|---|---|
| HassanNFT | ERC-721 ownership, minting, and token metadata |
| EnglishAuction | Auction initialization, bidding, refund accounting, and settlement |

The auction contract does not implement a new NFT collection. It interacts with an existing ERC-721 token through its interface.

## Smart Contract Design

Main implementation:

`src/EnglishAuction.sol`

### IERC721 Interface

The project defines a minimal ERC-721 interface containing the functions required for NFT transfers:

```solidity
interface IERC721 {
    function safeTransferFrom(
        address from,
        address to,
        uint256 tokenId
    ) external;

    function transferFrom(
        address from,
        address to,
        uint256 tokenId
    ) external;
}
```

This keeps the auction contract independent from the full implementation of the NFT collection.

### State Variables

| Variable | Type | Description |
|---|---|---|
| `nft` | `IERC721` | Reference to the NFT contract |
| `nftId` | `uint256` | ID of the NFT being auctioned |
| `seller` | `address payable` | Original NFT owner |
| `endAt` | `uint256` | Auction deadline |
| `started` | `bool` | Whether the auction has started |
| `ended` | `bool` | Whether the auction has ended |
| `highestBidder` | `address` | Current highest bidder |
| `highestBid` | `uint256` | Current highest bid |
| `bids` | `mapping(address => uint256)` | Refundable balances of outbid participants |

### Constructor

```solidity
constructor(
    address _nft,
    uint256 _nftId,
    uint256 _startingBid
)
```

The constructor initializes the auction configuration.

It:

1. Stores the NFT contract address.
2. Stores the NFT token ID.
3. Sets the deployer as the seller.
4. Initializes the highest bid with the starting bid.

The auction remains inactive until the seller explicitly starts it.

### Start Auction

```solidity
function start() external
```

The `start()` function:

- Checks that the auction has not already started.
- Ensures that only the seller can start the auction.
- Transfers the NFT from the seller to the auction contract.
- Marks the auction as started.
- Sets the deadline to seven days after the current block timestamp.
- Emits the `Start` event.

The seller must approve the auction contract before calling this function.

### Place a Bid

```solidity
function bid() external payable
```

The `bid()` function accepts ETH from participants.

It validates that:

- The auction has started.
- The deadline has not been reached.
- The submitted amount is greater than the current highest bid.

When a new valid bid is submitted, the previous highest bid is credited to the previous bidder's balance.

The contract then updates:

- `highestBidder`
- `highestBid`

Finally, it emits the `Bid` event.

### Withdraw

```solidity
function withdraw() external
```

Participants who have been outbid can withdraw their refundable balances.

The function:

1. Reads the caller's refundable balance.
2. Resets the recorded balance to zero.
3. Transfers the ETH to the caller.
4. Reverts if the transfer fails.
5. Emits the `Withdraw` event.

The balance is cleared before the external call, following the checks-effects-interactions pattern.

### End Auction

```solidity
function end() external
```

The `end()` function finalizes the auction after the deadline.

It checks that:

- The auction has started.
- The deadline has been reached.
- The auction has not already ended.

If a winning bidder exists:

- The auction is marked as ended.
- The NFT is transferred to the highest bidder.
- The highest bid is transferred to the seller.

If there are no bids:

- The NFT is returned to the seller.
- No ETH proceeds are transferred.

The function emits the `End` event after settlement.

### Events

| Event | Parameters | Description |
|---|---|---|
| `Start` | None | Emitted when the auction starts |
| `Bid` | `sender`, `amount` | Emitted when a new highest bid is accepted |
| `Withdraw` | `bidder`, `amount` | Emitted when a participant withdraws a refundable balance |
| `End` | `winner`, `amount` | Emitted when the auction is finalized |

These events provide an observable record of important auction activities.

## Security Considerations

The implementation includes several important validation and fund-management practices.

### Access Control

Only the seller can start the auction.

### Auction State Validation

The contract checks whether the auction has started, whether it has ended, and whether the deadline permits the requested operation.

### Bid Validation

Every bid must exceed the current highest bid.

### Refund Accounting

When a participant is outbid, their previous bid is recorded in the `bids` mapping rather than immediately sent back through an external call.

### Checks-Effects-Interactions

The withdrawal function clears the recorded refundable balance before transferring ETH.

### NFT Custody

The NFT is transferred to the auction contract when the auction starts, rather than remaining under the seller's control throughout the bidding period.

### Important Security Limitations

The current implementation is an educational and portfolio project, not an audited production auction system.

In particular:

- Seller proceeds are transferred directly inside `end()`. If the seller cannot receive ETH, settlement reverts. A pull-payment mechanism would improve this design.
- The winning NFT transfer uses `safeTransferFrom()`. A contract-based bidder must implement the ERC-721 receiver interface to accept the NFT.
- The project has not undergone a professional security audit.
- Additional adversarial, invariant, and integration testing would be appropriate before production use.

## Technology Stack

| Technology | Role |
|---|---|
| Solidity | Smart contract programming language |
| Foundry | Development, compilation, testing, and deployment |
| Forge | Contract build and test runner |
| Cast | Ethereum RPC and contract interaction utility |
| Ethereum Sepolia | Deployment and testing network |
| ERC-721 | NFT standard |
| Ether | Auction bidding currency |
| Etherscan | Contract source verification and transaction exploration |
| Sourcify | Contract verification and source repository |
| Blockscout | Alternative Sepolia block explorer |
| Make | Deployment and verification command automation |

## Project Structure

```text
english-auction/
│
├── lib/
│   └── forge-std/
│
├── src/
│   └── EnglishAuction.sol
│
├── test/
│   └── EnglishAuction.t.sol
│
├── script/
│
├── .env.example
├── .gitignore
├── foundry.toml
├── Makefile
└── README.md
```

| Directory / File | Purpose |
|---|---|
| `src/` | Smart contract implementation |
| `test/` | Foundry unit and fuzz tests |
| `script/` | Deployment and interaction scripts |
| `lib/` | Foundry dependencies |
| `.env.example` | Environment variable template |
| `.gitignore` | Excludes local and generated files |
| `foundry.toml` | Foundry configuration |
| `Makefile` | Deployment and verification commands |

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Git
- Foundry
- Solidity compiler support through Foundry
- An Ethereum Sepolia RPC endpoint
- A configured Foundry keystore account
- An Etherscan API key for Etherscan verification

### Clone the Repository

```bash
git clone --recurse-submodules https://github.com/Hassan5737/english-auction.git

cd english-auction
```

### Install Dependencies

```bash
forge install
```

### Build the Project

```bash
forge build
```

## Environment Configuration

Create your local environment file from the example:

```bash
cp .env.example .env
```

Configure the required variables:

```env
RPC_URL=YOUR_SEPOLIA_RPC_URL

ETHERSCAN_API_KEY=YOUR_ETHERSCAN_API_KEY

NFT_ADDRESS=0x9b3FDaEa3b4f2C4732Cb932a45ae49bDb4b6edfE

NFT_ID=0

STARTING_BID=10000000000000000

CONTRACT_ADDRESS=0x60A26d0D8dFf09B0B911e9c02FFe25AA7C70eA54
```

The supplied NFT address and token ID refer to the previously deployed HassanNFT collection.

**Security Note:** Never commit your `.env` file, private keys, keystore passwords, or API credentials. The repository includes `.env.example` as a safe configuration template.

## Build and Test

### Compile

```bash
forge build
```

### Run All Tests

```bash
forge test -vvv
```

### Run Tests with Gas Reports

```bash
forge test --gas-report
```

### Generate Coverage Report

```bash
forge coverage
```

## Test Coverage

The project includes a dedicated Foundry test suite:

`test/EnglishAuction.t.sol`

The suite tests successful execution paths, access restrictions, invalid inputs, failed transfers, and auction settlement.

### Test Scenarios

| Category | Tested Scenarios |
|---|---|
| Constructor | NFT address, token ID, seller, starting bid, initial state |
| Start | Successful start, repeated start, unauthorized caller, missing approval |
| NFT Approval | Individual approval and operator approval |
| Bidding | First bid, multiple bids, outbid balance updates |
| Bid Validation | Auction not started, deadline reached, bid too low |
| Withdraw | Successful withdrawal, zero balance, failed ETH transfer |
| Settlement | Winning bidder receives NFT, seller receives ETH |
| No-Bid Auction | NFT returned to seller |
| End Validation | Auction not started, premature ending, repeated ending |
| Failed Settlement | Seller rejecting ETH transfer |
| Fuzz Testing | Randomized bid and withdrawal behavior |

### Latest Test Execution

```text
Ran 22 tests for test/EnglishAuction.t.sol:EnglishAuctionTest

22 passed; 0 failed; 0 skipped
```

The suite contains a fuzz test:

```text
testFuzz_BidAndWithdraw(uint96,uint96)
runs: 256
```

### Coverage Results

Latest `forge coverage` output:

| Metric | EnglishAuction.sol | Coverage |
|---|---:|---:|
| Lines | 38 / 38 | 100% |
| Statements | 35 / 35 | 100% |
| Branches | 23 / 23 | 100% |
| Functions | 5 / 5 | 100% |

The test file also reports 100% across the displayed coverage metrics.

Coverage results demonstrate that the reported code paths were exercised by the test suite. They do not independently establish the absence of security vulnerabilities.

## Deployment

The project uses a Makefile to simplify contract deployment and verification.

### Deploy the Auction

```bash
make deploy
```

The deployment command uses:

- The configured Foundry keystore account.
- The configured Sepolia RPC URL.
- The NFT contract address.
- The NFT token ID.
- The starting bid.

The deployment creates the auction contract. The seller must still approve the NFT and call `start()` to activate the auction.

### Verify the Contract

```bash
make verify
```

The Makefile submits the contract source code and constructor arguments for Etherscan verification.

After deploying another auction instance, update `CONTRACT_ADDRESS` in your local `.env`.

## Contract Verification

The deployed EnglishAuction contract was submitted for source-code verification.

### Etherscan

**<a href="https://sepolia.etherscan.io/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54#code">View Verified Source Code on Etherscan</a>**

The Etherscan contract page displays:

- Source Code Verified
- Exact Match

### Sourcify

**<a href="https://repo.sourcify.dev/11155111/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54">Open Contract on Sourcify</a>**

A verification submission was sent to Sourcify. The repository link can be used to inspect the contract's verification record.

### Blockscout

**<a href="https://eth-sepolia.blockscout.com/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54">Open Contract on Blockscout</a>**

This link provides an alternative way to inspect the deployed contract and its on-chain activity.

## Deployment Details

| Parameter | Value |
|---|---|
| Network | Ethereum Sepolia |
| Chain ID | `11155111` |
| Contract | `EnglishAuction` |
| Contract Address | `0x60A26d0D8dFf09B0B911e9c02FFe25AA7C70eA54` |
| NFT Contract | `0x9b3FDaEa3b4f2C4732Cb932a45ae49bDb4b6edfE` |
| NFT ID | `0` |
| Starting Bid | `0.01 ETH` |
| Auction Duration | `7 days` |
| Solidity Compiler | `0.8.37` |
| EVM Version | `Osaka` |
| Optimizer | Disabled |
| Optimizer Runs Setting | `200` |
| Deployer | `0x708f5b324aCcC61c9bfc30bF10653783e3680d4E` |

### Deployment Transaction

[View Deployment Transaction on Etherscan](https://sepolia.etherscan.io/tx/0xc3904f5f57fab2b104e9424de74afb16227f3943d5d9d434ae360077f0bd4550)

### Contract Address

[View EnglishAuction Contract](https://sepolia.etherscan.io/address/0x60a26d0d8dff09b0b911e9c02ffe25aa7c70ea54)

## Known Limitations

The current version focuses on the core English auction mechanism.

The following limitations and considerations remain relevant:

- The auction duration is fixed at seven days.
- The auction supports ETH bidding only.
- The contract does not include an administrative cancellation mechanism.
- The seller must approve the NFT before starting the auction.
- The auction must be explicitly started after deployment.
- The current settlement function transfers the seller's proceeds directly.
- Contract-based winners must support ERC-721 safe transfers.
- No dedicated frontend is included in this version.
- The project is deployed on a testnet and has not been professionally audited.

## Future Improvements

The next development steps include:

- Implement a pull-payment mechanism for seller proceeds.
- Improve handling of failed NFT and ETH transfers.
- Expand security testing with fuzzing and invariant testing.
- Add configurable auction duration.
- Add configurable minimum bid increments.
- Add a frontend using React and TypeScript.
- Integrate wallet connectivity using wagmi and viem.
- Display NFT details, current bids, auction countdowns, and bidder activity.
- Provide a complete end-to-end NFT auction experience.

The planned frontend will turn the current smart contract into a more complete full-stack decentralized application.

## Learning Outcomes

Building this project provided practical experience with:

- Understanding English and Dutch auction mechanisms.
- Implementing an ascending-price auction in Solidity.
- Managing NFT custody through smart contracts.
- Integrating independently deployed ERC-721 contracts.
- Handling payable functions and ETH transfers.
- Managing refundable bidder balances.
- Applying checks-effects-interactions.
- Implementing time-based auction logic with `block.timestamp`.
- Writing unit and fuzz tests using Foundry.
- Measuring smart contract test coverage.
- Deploying and verifying smart contracts on Ethereum Sepolia.

## Author

**Hassan Ahmed Hassan**

- GitHub: [Hassan5737](https://github.com/Hassan5737)
- LinkedIn: [Hassan Ahmed Assad](https://www.linkedin.com/in/hassan-ahmed-assad/)

---

This project is part of my ongoing Blockchain and Web3 engineering journey, focused on building practical Ethereum applications, integrating smart contracts, and developing a deeper understanding of decentralized application architecture.