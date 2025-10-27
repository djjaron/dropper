// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
}

interface IPancakeRouter {
    function swapExactTokensForETHSupportingFeeOnTransferTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        address to,
        uint deadline
    ) external;
    function WETH() external pure returns (address);
}

contract IMG is IERC20 {
    string public constant name = "Infinite Money Glitch";
    string public constant symbol = "IMG";
    uint8 public constant decimals = 18;
    uint256 private _totalSupply = 1_000_000_000 * 10**decimals; // 1 Billion tokens

    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;
    mapping(address => bool) private _isExcludedFromFee;
    mapping(address => uint256) private _lastClaim;

    address public owner;
    address public constant DEAD = 0x000000000000000000000000000000000000dEaD;

    uint256 public constant TAX_FEE = 5; // 5% tax
    uint256 public constant HUNDRED_PERCENT = 100;

    uint256 private _totalBNBDistributed;
    uint256 private _totalBNBCollected;
    uint256 private _pendingBNBForRewards;

    IPancakeRouter public pancakeRouter;
    address public pancakePair;

    bool private inSwap;
    uint256 public swapThreshold = 1_000_000 * 10**decimals; // Swap after 1M tokens collected

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier lockTheSwap {
        inSwap = true;
        _;
        inSwap = false;
    }

    event BNBDistributed(uint256 amount);
    event RewardClaimed(address indexed holder, uint256 amount);

    constructor(address _routerAddress) {
        owner = msg.sender;
        _balances[msg.sender] = _totalSupply;

        // PancakeSwap Router on BSC
        pancakeRouter = IPancakeRouter(_routerAddress);

        // Exclude owner and contract from fees
        _isExcludedFromFee[owner] = true;
        _isExcludedFromFee[address(this)] = true;
        _isExcludedFromFee[DEAD] = true;

        emit Transfer(address(0), msg.sender, _totalSupply);
    }

    receive() external payable {
        _pendingBNBForRewards += msg.value;
    }

    function totalSupply() external view override returns (uint256) {
        return _totalSupply;
    }

    function balanceOf(address account) external view override returns (uint256) {
        return _balances[account];
    }

    function transfer(address recipient, uint256 amount) external override returns (bool) {
        _transfer(msg.sender, recipient, amount);
        return true;
    }

    function allowance(address _owner, address spender) external view override returns (uint256) {
        return _allowances[_owner][spender];
    }

    function approve(address spender, uint256 amount) external override returns (bool) {
        _approve(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address sender, address recipient, uint256 amount) external override returns (bool) {
        _transfer(sender, recipient, amount);

        uint256 currentAllowance = _allowances[sender][msg.sender];
        require(currentAllowance >= amount, "Transfer amount exceeds allowance");
        _approve(sender, msg.sender, currentAllowance - amount);

        return true;
    }

    function _approve(address _owner, address spender, uint256 amount) private {
        require(_owner != address(0), "Approve from zero address");
        require(spender != address(0), "Approve to zero address");

        _allowances[_owner][spender] = amount;
        emit Approval(_owner, spender, amount);
    }

    function _transfer(address sender, address recipient, uint256 amount) private {
        require(sender != address(0), "Transfer from zero address");
        require(recipient != address(0), "Transfer to zero address");
        require(amount > 0, "Transfer amount must be greater than zero");
        require(_balances[sender] >= amount, "Insufficient balance");

        // Check if we should swap collected tax to BNB
        uint256 contractTokenBalance = _balances[address(this)];
        bool shouldSwap = contractTokenBalance >= swapThreshold && !inSwap && sender != pancakePair;

        if (shouldSwap) {
            _swapTokensForBNB(contractTokenBalance);
        }

        bool takeFee = true;

        // If sender or recipient is excluded from fee, don't take fee
        if (_isExcludedFromFee[sender] || _isExcludedFromFee[recipient]) {
            takeFee = false;
        }

        _tokenTransfer(sender, recipient, amount, takeFee);
    }

    function _tokenTransfer(address sender, address recipient, uint256 amount, bool takeFee) private {
        if (!takeFee) {
            _balances[sender] -= amount;
            _balances[recipient] += amount;
            emit Transfer(sender, recipient, amount);
        } else {
            uint256 taxAmount = (amount * TAX_FEE) / HUNDRED_PERCENT;
            uint256 transferAmount = amount - taxAmount;

            _balances[sender] -= amount;
            _balances[recipient] += transferAmount;
            _balances[address(this)] += taxAmount;

            emit Transfer(sender, recipient, transferAmount);
            emit Transfer(sender, address(this), taxAmount);
        }
    }

    function _swapTokensForBNB(uint256 tokenAmount) private lockTheSwap {
        address[] memory path = new address[](2);
        path[0] = address(this);
        path[1] = pancakeRouter.WETH();

        _approve(address(this), address(pancakeRouter), tokenAmount);

        try pancakeRouter.swapExactTokensForETHSupportingFeeOnTransferTokens(
            tokenAmount,
            0,
            path,
            address(this),
            block.timestamp
        ) {
            // BNB received will be added via receive() function
        } catch {
            // Swap failed, will try again later
        }
    }

    function getPendingRewards(address holder) public view returns (uint256) {
        if (_balances[holder] == 0) return 0;

        uint256 holderBalance = _balances[holder];
        uint256 totalHoldings = _totalSupply - _balances[DEAD] - _balances[address(this)];

        if (totalHoldings == 0) return 0;

        uint256 holderShare = (_pendingBNBForRewards * holderBalance) / totalHoldings;
        return holderShare;
    }

    function claimRewards() external {
        uint256 reward = getPendingRewards(msg.sender);
        require(reward > 0, "No rewards to claim");
        require(address(this).balance >= reward, "Insufficient BNB in contract");

        _lastClaim[msg.sender] = block.timestamp;
        _totalBNBDistributed += reward;
        _pendingBNBForRewards -= reward;

        (bool success, ) = payable(msg.sender).call{value: reward}("");
        require(success, "BNB transfer failed");

        emit RewardClaimed(msg.sender, reward);
    }

    function manualSwap() external onlyOwner {
        uint256 contractBalance = _balances[address(this)];
        require(contractBalance > 0, "No tokens to swap");
        _swapTokensForBNB(contractBalance);
    }

    function setPancakePair(address _pair) external onlyOwner {
        pancakePair = _pair;
    }

    function setSwapThreshold(uint256 _threshold) external onlyOwner {
        swapThreshold = _threshold;
    }

    function excludeFromFee(address account, bool excluded) external onlyOwner {
        _isExcludedFromFee[account] = excluded;
    }

    function isExcludedFromFee(address account) external view returns (bool) {
        return _isExcludedFromFee[account];
    }

    function getTotalBNBDistributed() external view returns (uint256) {
        return _totalBNBDistributed;
    }

    function getContractBNBBalance() external view returns (uint256) {
        return address(this).balance;
    }

    function rescueBNB() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No BNB to rescue");
        payable(owner).transfer(balance);
    }

    function renounceOwnership() external onlyOwner {
        owner = address(0);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "New owner is zero address");
        owner = newOwner;
    }
}
