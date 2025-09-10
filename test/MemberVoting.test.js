const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MemberVoting", function () {
  let memberVoting;
  let owner;
  let voter1;
  let voter2;
  let member1;
  let member2;

  beforeEach(async function () {
    [owner, voter1, voter2, member1, member2] = await ethers.getSigners();

    const MemberVoting = await ethers.getContractFactory("MemberVoting");
    memberVoting = await MemberVoting.deploy();
    await memberVoting.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await memberVoting.owner()).to.equal(owner.address);
    });

    it("Should make owner an approved voter", async function () {
      expect(await memberVoting.approvedVoters(owner.address)).to.be.true;
    });
  });

  describe("Adding Members", function () {
    it("Should allow anyone to add a new member", async function () {
      await memberVoting.connect(member1).addMember(member1.address, "Member 1");
      
      const member = await memberVoting.getMember(member1.address);
      expect(member.memberAddress).to.equal(member1.address);
      expect(member.name).to.equal("Member 1");
      expect(member.isApproved).to.be.false;
      expect(member.exists).to.be.true;
    });

    it("Should not allow adding the same member twice", async function () {
      await memberVoting.connect(member1).addMember(member1.address, "Member 1");
      
      await expect(
        memberVoting.connect(member2).addMember(member1.address, "Member 1 Duplicate")
      ).to.be.revertedWith("Member already exists");
    });

    it("Should not allow adding zero address as member", async function () {
      await expect(
        memberVoting.connect(member1).addMember(ethers.ZeroAddress, "Invalid Member")
      ).to.be.revertedWith("Invalid address");
    });
  });

  describe("Adding Voters", function () {
    it("Should allow owner to add approved voters", async function () {
      await memberVoting.addApprovedVoter(voter1.address);
      expect(await memberVoting.approvedVoters(voter1.address)).to.be.true;
    });

    it("Should not allow non-owner to add voters", async function () {
      await expect(
        memberVoting.connect(voter1).addApprovedVoter(voter2.address)
      ).to.be.revertedWith("Only owner can perform this action");
    });

    it("Should not allow adding the same voter twice", async function () {
      await memberVoting.addApprovedVoter(voter1.address);
      
      await expect(
        memberVoting.addApprovedVoter(voter1.address)
      ).to.be.revertedWith("Voter already approved");
    });
  });

  describe("Voting", function () {
    beforeEach(async function () {
      // Add voters
      await memberVoting.addApprovedVoter(voter1.address);
      await memberVoting.addApprovedVoter(voter2.address);
      
      // Add members
      await memberVoting.connect(member1).addMember(member1.address, "Member 1");
    });

    it("Should allow approved voters to vote", async function () {
      await memberVoting.connect(voter1).voteOnMember(member1.address, true);
      
      const stats = await memberVoting.getVotingStats(member1.address);
      expect(stats.votesFor).to.equal(1);
      expect(stats.votesAgainst).to.equal(0);
      expect(stats.totalVotes).to.equal(1);
    });

    it("Should not allow non-approved voters to vote", async function () {
      await expect(
        memberVoting.connect(member2).voteOnMember(member1.address, true)
      ).to.be.revertedWith("Only approved voters can vote");
    });

    it("Should not allow voting on non-existent member", async function () {
      await expect(
        memberVoting.connect(voter1).voteOnMember(member2.address, true)
      ).to.be.revertedWith("Member does not exist");
    });

    it("Should not allow voting twice on the same member", async function () {
      await memberVoting.connect(voter1).voteOnMember(member1.address, true);
      
      await expect(
        memberVoting.connect(voter1).voteOnMember(member1.address, false)
      ).to.be.revertedWith("Already voted on this member");
    });

    it("Should approve member when more than 50% vote in favor", async function () {
      // Vote in favor
      await memberVoting.connect(voter1).voteOnMember(member1.address, true);
      await memberVoting.connect(voter2).voteOnMember(member1.address, true);
      
      const stats = await memberVoting.getVotingStats(member1.address);
      expect(stats.isApproved).to.be.true;
    });

    it("Should not approve member when less than 50% vote in favor", async function () {
      // Vote against
      await memberVoting.connect(voter1).voteOnMember(member1.address, false);
      await memberVoting.connect(voter2).voteOnMember(member1.address, false);
      
      const stats = await memberVoting.getVotingStats(member1.address);
      expect(stats.isApproved).to.be.false;
    });

    it("Should not allow voting on already approved member", async function () {
      // Approve member first
      await memberVoting.connect(voter1).voteOnMember(member1.address, true);
      await memberVoting.connect(voter2).voteOnMember(member1.address, true);
      
      // Try to vote again
      await expect(
        memberVoting.connect(owner).voteOnMember(member1.address, true)
      ).to.be.revertedWith("Member already approved");
    });
  });

  describe("Data Retrieval", function () {
    beforeEach(async function () {
      // Add voters
      await memberVoting.addApprovedVoter(voter1.address);
      await memberVoting.addApprovedVoter(voter2.address);
      
      // Add members
      await memberVoting.connect(member1).addMember(member1.address, "Member 1");
      await memberVoting.connect(member2).addMember(member2.address, "Member 2");
    });

    it("Should return all data correctly", async function () {
      const allData = await memberVoting.getAllData();
      
      expect(allData._totalMembers).to.equal(2);
      expect(allData._totalVoters).to.equal(3); // owner + voter1 + voter2
      expect(allData._memberAddresses).to.include(member1.address);
      expect(allData._memberAddresses).to.include(member2.address);
    });

    it("Should check if voter has voted on member", async function () {
      await memberVoting.connect(voter1).voteOnMember(member1.address, true);
      
      expect(await memberVoting.hasVotedOnMember(voter1.address, member1.address)).to.be.true;
      expect(await memberVoting.hasVotedOnMember(voter2.address, member1.address)).to.be.false;
    });
  });
});
