const hre = require("hardhat");

async function main() {
  console.log("Deploying MemberVoting contract...");

  // Get the contract factory
  const MemberVoting = await hre.ethers.getContractFactory("MemberVoting");

  // Deploy the contract
  const memberVoting = await MemberVoting.deploy();

  // Wait for deployment to finish
  await memberVoting.waitForDeployment();

  const contractAddress = await memberVoting.getAddress();

  console.log("MemberVoting deployed to:", contractAddress);
  console.log("Contract owner:", await memberVoting.owner());
  
  // Verify deployment by checking initial state
  const [owner] = await hre.ethers.getSigners();
  console.log("Deployer address:", owner.address);
  
  // Check if owner is an approved voter
  const isOwnerApprovedVoter = await memberVoting.approvedVoters(owner.address);
  console.log("Owner is approved voter:", isOwnerApprovedVoter);
  
  console.log("\n=== Contract Deployment Complete ===");
  console.log("Contract Address:", contractAddress);
  console.log("Network:", hre.network.name);
  console.log("Block Number:", await hre.ethers.provider.getBlockNumber());
  
  // Save contract address to a file for easy reference
  const fs = require('fs');
  const contractInfo = {
    contractAddress: contractAddress,
    network: hre.network.name,
    deploymentTime: new Date().toISOString(),
    owner: owner.address
  };
  
  fs.writeFileSync(
    'deployment-info.json', 
    JSON.stringify(contractInfo, null, 2)
  );
  
  console.log("Deployment info saved to deployment-info.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
