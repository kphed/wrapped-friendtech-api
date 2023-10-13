import { createPublicClient, webSocket, getContract } from 'viem'
import { base } from 'viem/chains'

export const createClient = (rpcUrl: string) => createPublicClient({
    chain: base,
    batch: { multicall: true },
    transport: webSocket(rpcUrl)
})

export const createContract = (address: `0x${string}`, abi: any, publicClient: any) => getContract({
    address,
    abi,
    publicClient,
});
