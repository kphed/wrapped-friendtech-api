import { Promise } from "bluebird";
import axios from 'axios';
import { createClient, createContract } from '../clients/viem';
import wrappedFriendtechAbi from '../abi/wrappedFriendtech.json';

// Constants.
const RPC_URL = 'wss://base-mainnet.g.alchemy.com/v2/AUc0cKMZTd5kpyK56rmXy4AIQTww55vU';
const WRAPPED_FRIENDTECH = '0xbeea45F16D512a01f7E2a3785458D4a7089c8514';
const WRAPPED_FRIENDTECH_DEPLOYMENT_BLOCK = 5168309n;
const API_URL = "https://prod-api.kosetto.com/users";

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

export const getWrappedMetadata = async (client: any, address: any) => {
    try {
        let data = await client.hGet("friends", address);

        if (data) {
            return JSON.parse(data);
        } else {

            try {
                const { data: newData } = await axios.get(`${API_URL}/${address}`);
                const { data: { data } } = await axios.get(`https://api.twitter.com/2/users/${newData.twitterUserId}?user.fields=profile_image_url`, {
                    headers: {
                        Authorization: 'Bearer AAAAAAAAAAAAAAAAAAAAAAJQqAEAAAAAzDxX9k9PU9qmYz54TfPQAk897pI%3DGDS4s6QS3GptfMINTOT60aeIVCO5Wmem9BGkbVlS9EvRttiXyj'
                    }
                });
                const newDataJSON = {
                    raw: newData,
                    title: "Wrapped Friendtech",
                    image: data && data.profile_image_url ? data.profile_image_url.replace(/normal/g, "400x400") : newData.twitterPfpUrl,
                    external_url: `https://friend.tech/${newData.twitterUsername}`,
                    description: "Wrapped Friendtech key/share.",
                    name: `Wrapped Friendtech: ${newData.twitterUsername}`,
                    attributes: [
                        {
                            trait_type: "Friendtech ID",
                            value: newData.id
                        },
                        {
                            trait_type: "Friendtech Address",
                            value: address
                        },
                        {
                            trait_type: "Twitter Username",
                            value: newData.twitterUsername
                        },
                        {
                            trait_type: "Twitter Name",
                            value: newData.twitterName
                        },
                        {
                            trait_type: "Twitter User ID",
                            value: newData.twitterUserId
                        }
                    ]
                };

                await client.hSet("friends", address, JSON.stringify(newDataJSON));

                return newDataJSON;
            } catch (err) {
                return err;
            }
        }

    } catch (err) {
        return err;
    }
}
