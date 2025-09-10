# Member Voting Smart Contract

A Solidity smart contract that implements a decentralized voting system for member approval. Anyone can add new members, and only approved voters can vote on their approval status.

## Features

- **Public Member Addition**: Anyone can add new members to the system
- **Approved Voter System**: Only pre-approved wallet addresses can vote
- **Majority Rule**: Members are approved when more than 50% of voters agree
- **Complete Data Access**: Function to retrieve all current contract data
- **Vote Tracking**: Track who voted and how they voted on each member

## Contract Functions

### Core Functions

1. **`addMember(address _memberAddress, string _name)`**
   - Anyone can call this function
   - Adds a new member to the voting system
   - Member starts as unapproved

2. **`voteOnMember(address _memberAddress, bool _inFavor)`**
   - Only approved voters can call this
   - Vote for or against a member's approval
   - Each voter can only vote once per member

3. **`addApprovedVoter(address _voter)`**
   - Only contract owner can call this
   - Adds a new approved voter to the system

4. **`getAllData()`**
   - Returns all current contract data
   - Includes member addresses, voter addresses, member details, and counts

### View Functions

- `getMember(address _memberAddress)` - Get specific member details
- `getVotesForMember(address _memberAddress)` - Get all votes for a member
- `hasVotedOnMember(address _voter, address _memberAddress)` - Check if voter voted
- `isMemberApproved(address _memberAddress)` - Check member approval status
- `getVotingStats(address _memberAddress)` - Get voting statistics for a member

## Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Compile Contract**
   ```bash
   npm run compile
   ```

3. **Run Tests**
   ```bash
   npm test
   ```

4. **Deploy to Local Network**
   ```bash
   # Start local Hardhat network
   npx hardhat node
   
   # In another terminal, deploy
   npm run deploy
   ```

5. **Deploy to Testnet**
   ```bash
   # Copy and configure environment variables
   cp env.example .env
   # Edit .env with your private key and RPC URL
   
   # Deploy to Sepolia testnet
   npm run deploy-testnet
   ```

## Usage Examples

### Adding Members
```javascript
// Anyone can add a member
await memberVoting.addMember("0x1234...", "John Doe");
```

### Adding Voters
```javascript
// Only owner can add voters
await memberVoting.addApprovedVoter("0x5678...");
```

### Voting
```javascript
// Approved voters can vote
await memberVoting.voteOnMember("0x1234...", true); // Vote in favor
await memberVoting.voteOnMember("0x1234...", false); // Vote against
```

### Getting Data
```javascript
// Get all contract data
const allData = await memberVoting.getAllData();
console.log("Total members:", allData._totalMembers);
console.log("Total voters:", allData._totalVoters);

// Get specific member details
const member = await memberVoting.getMember("0x1234...");
console.log("Member name:", member.name);
console.log("Is approved:", member.isApproved);
```

## Contract Architecture

### State Variables
- `owner`: Contract owner address
- `approvedVoters`: Mapping of approved voter addresses
- `members`: Mapping of member addresses to Member structs
- `votes`: Nested mapping of votes (member => voter => Vote)
- `memberAddresses`: Array of all member addresses
- `voterAddresses`: Array of all voter addresses

### Structs
```solidity
struct Member {
    address memberAddress;
    string name;
    bool isApproved;
    uint256 votesFor;
    uint256 votesAgainst;
    uint256 totalVotes;
    bool exists;
}

struct Vote {
    address voter;
    bool inFavor;
    bool hasVoted;
}
```

## Events

- `MemberAdded`: Emitted when a new member is added
- `VoteCast`: Emitted when a vote is cast
- `MemberApproved`: Emitted when a member is approved
- `VoterAdded`: Emitted when a new voter is added
- `VoterRemoved`: Emitted when a voter is removed

## Security Features

- **Access Control**: Only owner can add/remove voters
- **Vote Integrity**: Each voter can only vote once per member
- **Input Validation**: Prevents invalid addresses and duplicate entries
- **State Protection**: Prevents voting on already approved members

## Testing

The contract includes comprehensive tests covering:
- Member addition and validation
- Voter management
- Voting functionality
- Approval logic
- Data retrieval functions
- Access control and security

Run tests with:
```bash
npm test
```

## Deployment

After deployment, the contract address and deployment information will be saved to `deployment-info.json`.

## License

MIT License - see the contract source code for details.
# TXB-APP
# TXB-APP
