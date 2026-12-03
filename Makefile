-include .env

.PHONY: deploy verify

deploy:
	forge create src/EnglishAuction.sol:EnglishAuction \
	--account hassanAccount \
	--rpc-url $(RPC_URL) \
	--broadcast \
	--constructor-args $(NFT_ADDRESS) $(NFT_ID) $(STARTING_BID)

verify:
	@forge verify-contract \
	$(CONTRACT_ADDRESS) \
	src/EnglishAuction.sol:EnglishAuction \
	--chain sepolia \
	--etherscan-api-key $(ETHERSCAN_API_KEY) \
	--constructor-args $$(cast abi-encode "constructor(address,uint256,uint256)" $(NFT_ADDRESS) $(NFT_ID) $(STARTING_BID)) \
	--watch