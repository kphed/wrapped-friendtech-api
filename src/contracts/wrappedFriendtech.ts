import { Promise } from "bluebird";
import { createClient, createContract } from '../clients/viem';
import wrappedFriendtechAbi from '../abi/wrappedFriendtech.json';

// Constants.
const RPC_URL = 'wss://base-mainnet.g.alchemy.com/v2/AUc0cKMZTd5kpyK56rmXy4AIQTww55vU';
const WRAPPED_FRIENDTECH = '0xbeea45F16D512a01f7E2a3785458D4a7089c8514';
const WRAPPED_FRIENDTECH_DEPLOYMENT_BLOCK = 5168309n;

// Viem.
const client = createClient(RPC_URL);
const wrappedFriendtech: any = createContract(WRAPPED_FRIENDTECH, wrappedFriendtechAbi, client);

const getWrapEvents = () => client.getContractEvents({
    address: WRAPPED_FRIENDTECH,
    abi: wrappedFriendtechAbi,
    eventName: 'TransferSingle',
    args: {
        from: '0x0000000000000000000000000000000000000000',
    },
    fromBlock: WRAPPED_FRIENDTECH_DEPLOYMENT_BLOCK
});

export const getWrappedTotalSupply = async () => {
    try {
        const events = await getWrapEvents();
        const wrapped: { [key: `0x${string}`]: number } = {};

        await Promise.each(events, async ({ args: { id } }: any) => {
            // Reassign `id` to casted address.
            id = `0x${id.toString(16)}`;

            if (!wrapped[id]) {
                wrapped[id] = (await wrappedFriendtech.read.totalSupply([id])).toString();
            }
        });

        return wrapped;
    } catch (err) {
        throw err;
    }
}
