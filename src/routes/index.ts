import errs from "restify-errors";
import axios from "axios";
import { getWrappedTotalSupply } from "../contracts/wrappedFriendtech";

const API_URL = "https://prod-api.kosetto.com/users";

export default (app: any, client: any) => {
    app.get("/status", (_: any, res: any, next: any) => {
        res.send(200);

        next();
    });

    app.get('/friends/all', async (_: any, res: any) => {
        try {
            const wrapped = await getWrappedTotalSupply();

            res.json(wrapped);
        } catch (err) {
            res.send(new errs.BadRequestError("Request failed"));
        }
    });

    app.get("/friends/:address", async (req: any, res: any) => {
        const address = req.params.address.toLowerCase();

        try {
            let data = await client.hGet("friends", address);

            if (data) {
                res.json(JSON.parse(data));
            } else {

                try {
                    const { data: newData } = await axios.get(`${API_URL}/${address}`);
                    const { data: { data } } = await axios.get(`https://api.twitter.com/2/users/${newData.twitterUserId}?user.fields=profile_image_url`, {
                        headers: {
                            Authorization: 'Bearer AAAAAAAAAAAAAAAAAAAAAAJQqAEAAAAAzDxX9k9PU9qmYz54TfPQAk897pI%3DGDS4s6QS3GptfMINTOT60aeIVCO5Wmem9BGkbVlS9EvRttiXyj'
                        }
                    });
                    const newDataJSON = {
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

                    res.json(newDataJSON);
                } catch (err) {
                    return res.send(new errs.BadRequestError("Invalid Address"));
                }
            }

        } catch (err) {
            res.send(new errs.BadRequestError("Invalid Address"));
        }
    })
};
