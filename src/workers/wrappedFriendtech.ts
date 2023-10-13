import { createClient, createContract } from '../clients/viem';
import wrappedFriendtechAbi from '../abi/wrappedFriendtech.json';

// Constants.
const RPC_URL = 'wss://base-mainnet.g.alchemy.com/v2/AUc0cKMZTd5kpyK56rmXy4AIQTww55vU';
const WRAPPED_FRIENDTECH = '0xbeea45F16D512a01f7E2a3785458D4a7089c8514';
const WRAPPED_FRIENDTECH_DEPLOYMENT_BLOCK = 5168309n;

// Viem.
const client = createClient(RPC_URL);
const wrappedFriendtech = createContract(WRAPPED_FRIENDTECH, wrappedFriendtechAbi, client);

const getWrapEvents = () => client.getContractEvents({
    address: WRAPPED_FRIENDTECH,
    abi: wrappedFriendtechAbi,
    eventName: 'TransferSingle',
    args: {
        from: '0x0000000000000000000000000000000000000000',
    },
    fromBlock: WRAPPED_FRIENDTECH_DEPLOYMENT_BLOCK
});

const getUnwrapEvents = () => client.getContractEvents({
    address: WRAPPED_FRIENDTECH,
    abi: wrappedFriendtechAbi,
    eventName: 'TransferSingle',
    args: {
        to: '0x0000000000000000000000000000000000000000',
    },
    fromBlock: WRAPPED_FRIENDTECH_DEPLOYMENT_BLOCK
});

const getWrapped = async () => {
    const events = [...await getWrapEvents(), ...await getUnwrapEvents()];
    const wrapped: { [key: `0x${string}`]: number } = {};

    events.forEach(({ args: { id, from, to } }: any) => {
        console.log('id', id);
        console.log('from', from);
        console.log('to', to);
        console.log('\n');

        if (!wrapped[id]) {
            wrapped[id] = 1;

            return;
        } else if (from === '0x0000000000000000000000000000000000000000') {
            ++wrapped[id];
        } else {
            --wrapped[id];
        }
    });

    console.log(wrapped);
}

getWrapped();
