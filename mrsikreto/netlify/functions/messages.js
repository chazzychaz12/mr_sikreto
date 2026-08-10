import crypto from "crypto";


function verifySession(cookieHeader) {

  if (!cookieHeader) {
    return false;
  }


  const match =
    cookieHeader.match(
      /(?:^|;\s*)session=([^;]+)/
    );


  if (!match) {
    return false;
  }


  const token = match[1];

  const parts = token.split(".");


  if (parts.length !== 2) {
    return false;
  }


  const data = parts[0];
  const signature = parts[1];


  const expected =
    crypto
      .createHmac(
        "sha256",
        process.env.SESSION_SECRET
      )
      .update(data)
      .digest("base64url");


  if (
    signature.length !==
    expected.length
  ) {
    return false;
  }


  if (
    !crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expected)
    )
  ) {
    return false;
  }


  try {

    const payload =
      JSON.parse(
        Buffer
          .from(data, "base64url")
          .toString()
      );


    return (
      payload.loggedIn === true &&
      payload.expires > Date.now()
    );

  } catch {

    return false;

  }
}


export default async (request) => {

  const authenticated =
    verifySession(
      request.headers.get("cookie")
    );


  if (!authenticated) {

    return new Response(
      JSON.stringify({
        error: "Unauthorized"
      }),
      {
        status: 401,

        headers: {
          "Content-Type":
            "application/json"
        }
      }
    );
  }


  try {

    const response =
      await fetch(
        `${process.env.SUPABASE_URL}/rest/v1/confessions?select=id,confession,codename,checkbox,created_at&order=created_at.desc`,
        {
          headers: {

            "apikey":
              process.env.SUPABASE_SERVICE_ROLE_KEY,

            "Authorization":
              `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`

          }
        }
      );


    if (!response.ok) {
      throw new Error("Database error");
    }


    const data =
      await response.json();


    return new Response(
      JSON.stringify({
        messages: data
      }),
      {
        status: 200,

        headers: {
          "Content-Type":
            "application/json"
        }
      }
    );

  } catch (error) {

    console.error(error);

    return new Response(
      JSON.stringify({
        error:
          "Unable to load messages."
      }),
      {
        status: 500,

        headers: {
          "Content-Type":
            "application/json"
        }
      }
    );
  }
};