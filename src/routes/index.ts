import errs from "restify-errors";
import axios from "axios";

const API_URL = "https://prod-api.kosetto.com/users";

export default (app: any, client: any) => {
    app.get("/status", (req: any, res: any, next: any) => {
        res.send(200);

        next();
    });

    app.get("/friends/:address", async (req: any, res: any) => {
        const address = req.params.address.toLowerCase();

        try {
            let data = await client.hGet("friends", address);

            if (data) return res.json(data);

            try {
                const { data: newData } = await axios.get(`${API_URL}/${address}`);
                const newDataJSON = JSON.stringify({
                    title: "Wrapped Friendtech",
                    image: newData.twitterPfpUrl,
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
                });

                await client.hSet("friends", address, newDataJSON);

                return res.json(newDataJSON);
            } catch (err) {
                return res.send(new errs.BadRequestError("Invalid Address"));
            }
        } catch (err) {
            return res.send(new errs.BadRequestError("Invalid Address"));
        }
    })
};
