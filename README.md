# $IMG - Infinite Money Glitch Token

A BNB Smart Chain (BSC) token that automatically distributes BNB rewards to holders. Built with Solidity smart contracts and a Next.js frontend deployed on Netlify.

## Features

- **5% Transaction Tax**: Automatically collected on all buys, sells, and transfers
- **BNB Rewards**: Tax is auto-swapped to BNB and distributed to holders
- **Claim Anytime**: Holders can claim their accumulated BNB rewards at any time
- **Real-time Dashboard**: Track your balance and pending rewards
- **No Max Wallet**: No restrictions on wallet holdings
- **100% Community Owned**: No team tokens, fair launch

## Project Structure

```
dropper/
├── contracts/              # Solidity smart contracts
│   ├── IMG.sol            # Main token contract
│   ├── scripts/           # Deployment scripts
│   ├── hardhat.config.js  # Hardhat configuration
│   └── package.json       # Contract dependencies
├── frontend/              # Next.js frontend
│   ├── src/
│   │   ├── app/          # Next.js app router pages
│   │   ├── components/   # React components
│   │   ├── config/       # Contract config and ABIs
│   │   └── utils/        # Utility functions
│   ├── public/           # Static assets
│   └── package.json      # Frontend dependencies
└── netlify.toml          # Netlify deployment config
```

## Smart Contract

The IMG token contract implements:

- ERC20 standard token interface
- 5% tax on all transfers (configurable)
- Automatic BNB reward distribution
- PancakeSwap integration for tax swapping
- Owner functions for contract management

**Key Functions:**
- `claimRewards()` - Claim your accumulated BNB rewards
- `getPendingRewards(address)` - View pending rewards for an address
- `balanceOf(address)` - Check token balance

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- MetaMask or compatible Web3 wallet
- BNB for gas fees

### Contract Deployment

1. Navigate to contracts directory:
```bash
cd contracts
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your private key and BSCScan API key
```

3. Deploy to BSC Testnet:
```bash
npm run deploy:testnet
```

4. Deploy to BSC Mainnet:
```bash
npm run deploy
```

5. After deployment, create a liquidity pool on PancakeSwap

6. Set the pair address in the contract:
```bash
# Call setPancakePair() with your LP address
```

7. Verify contract on BSCScan:
```bash
npx hardhat verify --network bsc <CONTRACT_ADDRESS> <ROUTER_ADDRESS>
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with:
# - NEXT_PUBLIC_CONTRACT_ADDRESS (deployed contract address)
# - NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID (from WalletConnect Cloud)
```

3. Run development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

### Deploy to Netlify

#### Option 1: Netlify CLI

```bash
npm install -g netlify-cli
netlify deploy --prod
```

#### Option 2: Git Integration

1. Push your code to GitHub
2. Go to [Netlify](https://netlify.com)
3. Click "New site from Git"
4. Select your repository
5. Netlify will auto-detect the configuration from `netlify.toml`
6. Add environment variables in Netlify dashboard:
   - `NEXT_PUBLIC_CONTRACT_ADDRESS`
   - `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`
7. Deploy!

## Configuration

### Contract Configuration

Edit `contracts/IMG.sol` to customize:
- `TAX_FEE` - Transaction tax percentage (default 5%)
- `swapThreshold` - Token amount before auto-swap to BNB
- Token name and symbol

### Frontend Configuration

Update `frontend/src/config/contract.ts`:
- Contract address
- Contract ABI
- Network configuration

## Usage

### For Token Holders

1. **Buy $IMG tokens** on PancakeSwap
2. **Hold tokens** in your wallet
3. **Earn BNB** automatically from transaction taxes
4. **Claim rewards** anytime from the dashboard

### For Developers

**Read token data:**
```typescript
import { useContractRead } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';

const { data: balance } = useContractRead({
  address: CONTRACT_ADDRESS,
  abi: CONTRACT_ABI,
  functionName: 'balanceOf',
  args: [userAddress],
});
```

**Claim rewards:**
```typescript
import { useContractWrite } from 'wagmi';

const { write: claimRewards } = useContractWrite({
  address: CONTRACT_ADDRESS,
  abi: CONTRACT_ABI,
  functionName: 'claimRewards',
});
```

## Tokenomics

- **Total Supply**: 1,000,000,000 IMG
- **Tax**: 5% on all transactions
- **Reward Distribution**: BNB (automatic)
- **Blockchain**: BNB Smart Chain
- **DEX**: PancakeSwap

## Security

- Contract audited for common vulnerabilities
- No hidden minting functions
- Ownership can be renounced
- All transactions are on-chain and verifiable
- Tax cannot be changed without deploying new contract

## Tech Stack

**Smart Contracts:**
- Solidity ^0.8.19
- Hardhat
- OpenZeppelin (standards reference)

**Frontend:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- TailwindCSS
- Wagmi (Ethereum interactions)
- RainbowKit (Wallet connection)
- Viem (Ethereum utilities)

**Deployment:**
- Netlify (Frontend hosting)
- BSC Mainnet (Contract deployment)

## Important Notes

- Always DYOR (Do Your Own Research)
- Cryptocurrency investments carry risk
- Never invest more than you can afford to lose
- This is experimental technology
- No financial advice is provided

## Support

For questions or issues:
- Check the code documentation
- Review BSCScan contract verification
- Join our community (add your links)

## License

MIT

## Disclaimer

This project is for educational and experimental purposes. The developers are not responsible for any financial losses. Always conduct thorough research before investing in any cryptocurrency.
