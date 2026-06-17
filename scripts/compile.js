import fs from 'fs';
import solc from 'solc';
import path from 'path';

const contractPath = path.resolve('contracts', 'ApplicationTracker.sol');
const source = fs.readFileSync(contractPath, 'utf8');

const input = {
    language: 'Solidity',
    sources: {
        'ApplicationTracker.sol': {
            content: source,
        },
    },
    settings: {
        outputSelection: {
            '*': {
                '*': ['abi', 'evm.bytecode.object'],
            },
        },
    },
};

console.log("Compiling ApplicationTracker...");
const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
    output.errors.forEach(err => console.error(err.formattedMessage));
    process.exit(1);
}

const contract = output.contracts['ApplicationTracker.sol']['ApplicationTracker'];

// Ensure artifacts directory exists
const artifactsDir = path.resolve('artifacts');
if (!fs.existsSync(artifactsDir)) {
    fs.mkdirSync(artifactsDir);
}

fs.writeFileSync(
    path.join(artifactsDir, 'ApplicationTracker.json'),
    JSON.stringify({
        abi: contract.abi,
        bytecode: contract.evm.bytecode.object,
    }, null, 2)
);

console.log("Compiled successfully! ABI and Bytecode saved to artifacts/ApplicationTracker.json");
