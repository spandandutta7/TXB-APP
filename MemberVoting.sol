// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MemberVoting {
    // Struct to store member information
    struct Member {
        address memberAddress;
        string name;
        bool isApproved;
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 totalVotes;
        bool exists;
    }

    // Struct to store vote information
    struct Vote {
        address voter;
        bool inFavor;
        bool hasVoted;
    }

    // State variables
    address public owner;
    mapping(address => bool) public approvedVoters;
    mapping(address => Member) public members;
    mapping(address => mapping(address => Vote)) public votes; // memberAddress => voter => Vote
    address[] public memberAddresses;
    address[] public voterAddresses;
    
    // Events
    event MemberAdded(address indexed memberAddress, string name);
    event VoteCast(address indexed voter, address indexed memberAddress, bool inFavor);
    event MemberApproved(address indexed memberAddress, string name);
    event VoterAdded(address indexed voter);
    event VoterRemoved(address indexed voter);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyApprovedVoter() {
        require(approvedVoters[msg.sender], "Only approved voters can vote");
        _;
    }

    modifier memberExists(address _memberAddress) {
        require(members[_memberAddress].exists, "Member does not exist");
        _;
    }

    constructor() {
        owner = msg.sender;
        approvedVoters[owner] = true;
        voterAddresses.push(owner);
    }

    // Function to add a new member (anyone can call this)
    function addMember(address _memberAddress, string memory _name) external {
        require(!members[_memberAddress].exists, "Member already exists");
        require(_memberAddress != address(0), "Invalid address");
        
        members[_memberAddress] = Member({
            memberAddress: _memberAddress,
            name: _name,
            isApproved: false,
            votesFor: 0,
            votesAgainst: 0,
            totalVotes: 0,
            exists: true
        });
        
        memberAddresses.push(_memberAddress);
        emit MemberAdded(_memberAddress, _name);
    }

    // Function to add approved voters (only owner)
    function addApprovedVoter(address _voter) external onlyOwner {
        require(!approvedVoters[_voter], "Voter already approved");
        require(_voter != address(0), "Invalid address");
        
        approvedVoters[_voter] = true;
        voterAddresses.push(_voter);
        emit VoterAdded(_voter);
    }

    // Function to remove approved voters (only owner)
    function removeApprovedVoter(address _voter) external onlyOwner {
        require(approvedVoters[_voter], "Voter not approved");
        require(_voter != owner, "Cannot remove owner as voter");
        
        approvedVoters[_voter] = false;
        
        // Remove from voterAddresses array
        for (uint256 i = 0; i < voterAddresses.length; i++) {
            if (voterAddresses[i] == _voter) {
                voterAddresses[i] = voterAddresses[voterAddresses.length - 1];
                voterAddresses.pop();
                break;
            }
        }
        
        emit VoterRemoved(_voter);
    }

    // Function to vote on a member (only approved voters)
    function voteOnMember(address _memberAddress, bool _inFavor) external onlyApprovedVoter memberExists(_memberAddress) {
        require(!members[_memberAddress].isApproved, "Member already approved");
        require(!votes[_memberAddress][msg.sender].hasVoted, "Already voted on this member");
        
        votes[_memberAddress][msg.sender] = Vote({
            voter: msg.sender,
            inFavor: _inFavor,
            hasVoted: true
        });
        
        if (_inFavor) {
            members[_memberAddress].votesFor++;
        } else {
            members[_memberAddress].votesAgainst++;
        }
        
        members[_memberAddress].totalVotes++;
        
        emit VoteCast(msg.sender, _memberAddress, _inFavor);
        
        // Check if member should be approved (more than 50% in favor)
        _checkApproval(_memberAddress);
    }

    // Internal function to check if member should be approved
    function _checkApproval(address _memberAddress) internal {
        Member storage member = members[_memberAddress];
        
        if (member.totalVotes > 0) {
            uint256 approvalThreshold = (member.totalVotes * 50) / 100;
            
            if (member.votesFor > approvalThreshold) {
                member.isApproved = true;
                emit MemberApproved(_memberAddress, member.name);
            }
        }
    }

    // Function to get all current data
    function getAllData() external view returns (
        address[] memory _memberAddresses,
        address[] memory _voterAddresses,
        Member[] memory _members,
        uint256 _totalMembers,
        uint256 _totalVoters
    ) {
        _memberAddresses = memberAddresses;
        _voterAddresses = voterAddresses;
        _totalMembers = memberAddresses.length;
        _totalVoters = voterAddresses.length;
        
        _members = new Member[](_totalMembers);
        for (uint256 i = 0; i < _totalMembers; i++) {
            _members[i] = members[memberAddresses[i]];
        }
    }

    // Function to get member details
    function getMember(address _memberAddress) external view memberExists(_memberAddress) returns (Member memory) {
        return members[_memberAddress];
    }

    // Function to get vote details for a specific member
    function getVotesForMember(address _memberAddress) external view memberExists(_memberAddress) returns (Vote[] memory) {
        uint256 voterCount = voterAddresses.length;
        Vote[] memory memberVotes = new Vote[](voterCount);
        
        for (uint256 i = 0; i < voterCount; i++) {
            memberVotes[i] = votes[_memberAddress][voterAddresses[i]];
        }
        
        return memberVotes;
    }

    // Function to check if a voter has voted on a specific member
    function hasVotedOnMember(address _voter, address _memberAddress) external view returns (bool) {
        return votes[_memberAddress][_voter].hasVoted;
    }

    // Function to get approval status of a member
    function isMemberApproved(address _memberAddress) external view memberExists(_memberAddress) returns (bool) {
        return members[_memberAddress].isApproved;
    }

    // Function to get voting statistics for a member
    function getVotingStats(address _memberAddress) external view memberExists(_memberAddress) returns (
        uint256 votesFor,
        uint256 votesAgainst,
        uint256 totalVotes,
        bool isApproved
    ) {
        Member memory member = members[_memberAddress];
        return (member.votesFor, member.votesAgainst, member.totalVotes, member.isApproved);
    }
}
