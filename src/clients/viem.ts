import { createPublicClient, webSocket } from 'viem'
import { base } from 'viem/chains'

const RPC_URL = {
    BASE: 'wss://base-mainnet.g.alchemy.com/v2/AUc0cKMZTd5kpyK56rmXy4AIQTww55vU'
}
const client = createPublicClient({
    chain: base,
    batch: { multicall: true },
    transport: webSocket(RPC_URL.BASE)
})

export default client;
