const hre = require("hardhat");

async function main() {
  console.log("Deploying IMG Token to BSC...");

  // PancakeSwap Router addresses
  const ROUTER_ADDRESS_MAINNET = "0x10ED43C718714eb63d5aA57B78B54704E256024E";
  const ROUTER_ADDRESS_TESTNET = "0xD99D1c33F9fC3444f8101754aBC46c52416550D1";

  const network = hre.network.name;
  const routerAddress = network === "bsc" ? ROUTER_ADDRESS_MAINNET : ROUTER_ADDRESS_TESTNET;

  console.log(`Network: ${network}`);
  console.log(`Router: ${routerAddress}`);

  // Deploy IMG Token
  const IMG = await hre.ethers.getContractFactory("IMG");
  const img = await IMG.deploy(routerAddress);

  await img.waitForDeployment();

  const address = await img.getAddress();
  console.log(`IMG Token deployed to: ${address}`);

  console.log("\n=== Deployment Summary ===");
  console.log(`Token Name: Infinite Money Glitch`);
  console.log(`Symbol: IMG`);
  console.log(`Total Supply: 1,000,000,000 IMG`);
  console.log(`Tax: 5%`);
  console.log(`Contract Address: ${address}`);
  console.log(`Network: ${network}`);

  console.log("\n=== Next Steps ===");
  console.log("1. Create liquidity pool on PancakeSwap");
  console.log("2. Set the pair address using: setPancakePair()");
  console.log("3. Verify contract on BSCScan:");
  console.log(`   npx hardhat verify --network ${network} ${address} ${routerAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
