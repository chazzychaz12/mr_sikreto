export default async (request) => {

  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({
        error: "Method not allowed"
      }),
      {
        status: 405,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }

  try {

    const body = await request.json();

    const confession =
      String(body.confession || "").trim();

    const codename =
      String(body.codename || "").trim();

    const checkbox =
      String(body.checkbox || "Text").trim();


    if (!confession || !codename) {
      return new Response(
        JSON.stringify({
          error: "Message and code name are required."
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }


    if (
      checkbox !== "Text" &&
      checkbox !== "Voiced"
    ) {
      return new Response(
        JSON.stringify({
          error: "Invalid submission type."
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }


    if (confession.length > 5000) {
      return new Response(
        JSON.stringify({
          error: "Message is too long."
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }


    if (codename.length > 50) {
      return new Response(
        JSON.stringify({
          error: "Code name is too long."
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }


    const response = await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/confessions`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          "apikey":
            process.env.SUPABASE_SERVICE_ROLE_KEY,

          "Authorization":
            `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,

          "Prefer":
            "return=minimal"
        },

        body: JSON.stringify({
          confession,
          codename,
          checkbox
        })
      }
    );


    if (!response.ok) {

      console.error(
        await response.text()
      );

      throw new Error("Database error");
    }


    return new Response(
      JSON.stringify({
        success: true
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

  } catch (error) {

    console.error(error);

    return new Response(
      JSON.stringify({
        error: "Unable to submit message."
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};