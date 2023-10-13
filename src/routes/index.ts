import errs from "restify-errors";
import { Promise } from 'bluebird';
import { getWrappedTotalSupply, getWrappedMetadata } from "../contracts/wrappedFriendtech";

export default (app: any, client: any) => {
    app.get("/status", (_: any, res: any, next: any) => {
        res.send(200);

        next();
    });

    app.get('/friends/all', async (_: any, res: any) => {
        try {
            const wrapped: any = await getWrappedTotalSupply();

            await Promise.each(Object.keys(wrapped), async (address: any) => {
                wrapped[address] = {
                    totalSupply: wrapped[address],
                    ...(await getWrappedMetadata(client, address))
                }
            });

            res.json(wrapped);
        } catch (err) {
            res.send(new errs.BadRequestError("Request failed"));
        }
    });

    app.get("/friends/:address", async (req: any, res: any) => {
        const address = req.params.address.toLowerCase();

        try {
            res.json(await getWrappedMetadata(client, address));
        } catch (err) {
            res.send(new errs.BadRequestError("Invalid Address"));
        }
    })
};
