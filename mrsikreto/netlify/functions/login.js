import crypto from "crypto";


function createSession() {

  const payload = {
    loggedIn: true,
    expires:
      Date.now() +
      (1000 * 60 * 60 * 24 * 7)
  };


  const data =
    Buffer
      .from(
        JSON.stringify(payload)
      )
      .toString("base64url");


  const signature =
    crypto
      .createHmac(
        "sha256",
        process.env.SESSION_SECRET
      )
      .update(data)
      .digest("base64url");


  return `${data}.${signature}`;

}


function safeEqual(a, b) {

  const x =
    Buffer.from(a || "");

  const y =
    Buffer.from(b || "");


  if (x.length !== y.length) {
    return false;
  }


  return crypto.timingSafeEqual(
    x,
    y
  );

}


export default async (request) => {

  if (request.method !== "POST") {

    return new Response(
      "Method not allowed",
      {
        status: 405
      }
    );

  }


  try {

    const body =
      await request.json();


    const username =
      String(
        body.username || ""
      );


    const password =
      String(
        body.password || ""
      );


    const correctUsername =
      process.env.ADMIN_USERNAME;


    const correctPassword =
      process.env.ADMIN_PASSWORD;


    const valid =
      safeEqual(
        username,
        correctUsername
      ) &&
      safeEqual(
        password,
        correctPassword
      );


    if (!valid) {

      return new Response(
        JSON.stringify({
          error:
            "Invalid credentials"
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


    const session =
      createSession();


    return new Response(
      JSON.stringify({
        success: true
      }),
      {
        status: 200,

        headers: {

          "Content-Type":
            "application/json",

          "Set-Cookie":
            `session=${session}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800`

        }
      }
    );


  } catch {

    return new Response(
      JSON.stringify({
        error:
          "Login failed"
      }),
      {
        status: 400,

        headers: {
          "Content-Type":
            "application/json"
        }
      }
    );

  }

};