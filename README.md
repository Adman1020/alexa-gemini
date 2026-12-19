# Alexa, ask Gemini

Add Google's Gemini AI to your Echo:

> "Alexa, ask Gemini how do I boil an egg for a runny yolk?"
> "Alexa, ask Gemini to explain how a heat pump works."
> "Alexa, open Gemini" … and keep chatting.

**It costs nothing.** Gemini's free API tier answers the questions, and Vercel's free plan hosts the skill. You don't need a server, a domain or any coding. Setup takes about 15 minutes in a web browser.

The skill is private to you. It works on the Echo devices on your own Amazon account, and nobody else can use it.

---

## What you need

You need four free accounts. You can create the last three as you go.

| Account | Why | Card needed? |
|---|---|---|
| **Amazon**: the account your Echo uses | to create your private Alexa skill | No |
| **Google** | to get a free Gemini API key | No |
| **GitHub** ([sign up](https://github.com/signup)) | Vercel uses it to sign in and keeps a copy of this code there | No |
| **Vercel** (sign up with GitHub, at the start of step 3) | free hosting for the skill | No |

---

## Step 1: Get your free Gemini API key (2 minutes)

1. Go to **[aistudio.google.com/apikey](https://aistudio.google.com/apikey)** and sign in with your Google account.
2. If asked, accept the terms.
3. Click **Create API key**, then copy the key.
4. Paste it into a note for now. You'll need it in step 3.

> ⚠️ Treat this key like a password. Don't post it anywhere.
> Don't turn on billing for this Google project. Without billing you can never be charged, and the free limits are plenty for a household.

---

## Step 2: Create your Alexa skill (5 minutes)

1. Go to **[developer.amazon.com/alexa/console/ask](https://developer.amazon.com/alexa/console/ask)**.
   Sign in with **the same Amazon account your Echo uses**. If asked, fill in the short developer profile. It's free.
2. Click **Create Skill**.
3. **Name:** `Gemini`.
   **Primary locale:** your Echo's language, such as *English (UK)* or *English (US)*. Any English locale works.
   Click **Next**.
4. On the next screens, choose:
   - Type of experience: **Other**
   - Model: **Custom**
   - Hosting service: **Provision your own**

   Click **Next**, choose **Start from Scratch**, then **Create Skill**. Wait a few seconds.
5. In the left menu, open **Interaction Model**, then **JSON Editor**.
6. Open **[this file](https://raw.githubusercontent.com/Adman1020/alexa-gemini/main/interaction-model.json)**, select all of it (Ctrl+A or Cmd+A) and copy it.
   In the JSON Editor, select everything and **replace it with what you copied**.
7. Click **Save**, then **Build skill**. Wait for *"Build Successful"*. It takes about a minute.
8. In the left menu, click **Endpoint**. At the top you'll see **Your Skill ID**, which looks like `amzn1.ask.skill.1234abcd-…`.
   Click **Copy to clipboard** and paste it into your note.

Leave this browser tab open. You'll come back to it in step 4.

---

## Step 3: Put the skill online with Vercel (5 minutes)

**First, create your free Vercel account.** If you click the deploy button before you have an account, Vercel signs you up and then drops you on its home page instead of carrying on. Signing up first avoids that.

1. Open **[vercel.com/signup](https://vercel.com/signup)** in a new tab, so this guide stays open.
2. Choose **Hobby** (the free plan) and type your name.
3. Click **Continue with GitHub** and allow access. If you don't have a GitHub account yet, you can create one there.
4. When you reach the Vercel dashboard, you're signed in. Close that tab and come back to this guide. You don't need to click anything else in Vercel.

**Now deploy the skill:**

5. Click this button:

   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAdman1020%2Falexa-gemini&project-name=alexa-gemini&repository-name=alexa-gemini&env=GEMINI_API_KEY,ALEXA_SKILL_ID&envDescription=Your%20Gemini%20API%20key%20(step%201)%20and%20Alexa%20skill%20ID%20(step%202)&envLink=https%3A%2F%2Fgithub.com%2FAdman1020%2Falexa-gemini%23step-3-put-the-skill-online-with-vercel-5-minutes)

6. Vercel asks where to create your own copy of the code.
   - **Git Scope:** the first time, this box is empty. Click it and choose **Add GitHub Scope**. GitHub asks you to install **Vercel**. Choose your own account, select **All repositories**, and click **Install**. Vercel needs this to create the new repository for you, and you can narrow it later in GitHub's settings. You'll be sent back, so now pick your GitHub username in the box.
   - **Private Repository Name:** keep `alexa-gemini` and leave it private.
   - Click **Create**. If it asks you to sign in, choose **Continue with GitHub**.
7. Vercel asks for two values:
   - `GEMINI_API_KEY`: paste your key from step 1.
   - `ALEXA_SKILL_ID`: paste your Skill ID from step 2.
8. Click **Deploy** and wait about a minute for the confetti 🎉.
9. Click **Continue to Project**. Under **Domains**, find your web address. It looks like `alexa-gemini-abc.vercel.app`.

   > ⚠️ Use the address shown under **Domains**, which is the short one. Vercel locks the long addresses with random letters in them, and Alexa can't use those.

10. **Check it works.** Open your address with `/api/alexa` added to the end, for example:
    `https://alexa-gemini-abc.vercel.app/api/alexa`

    You should see:
    ```
    alexa-gemini is running.
    GEMINI_API_KEY: set
    ALEXA_SKILL_ID: set
    ```
    If either line says **MISSING**, see [Changing a setting](#changing-a-setting).

---

## Step 4: Connect Alexa to it (1 minute)

1. Go back to the Alexa developer console tab and open **Endpoint** in the left menu.
2. Select **HTTPS**.
3. In **Default Region**, paste your full address with `/api/alexa` on the end:
   `https://alexa-gemini-abc.vercel.app/api/alexa`
4. In the dropdown below it, choose:
   **"My development endpoint is a sub-domain of a domain that has a wildcard certificate from a certificate authority"**
5. Click **Save** at the top.

---

## Step 5: Turn it on and try it

1. Click the **Test** tab at the top of the developer console.
2. Change **"Skill testing is enabled in"** from *Off* to **Development**.
3. In the box on the left, type: `ask gemini to explain quantum computing like I'm 10` and press Enter. Plain Alexa can't answer this one, so you'll know it's Gemini answering.
   Gemini should answer. 🎉
4. Now talk to your Echo:
   - **"Alexa, ask Gemini to explain quantum computing like I'm 10."**
   - **"Alexa, ask Gemini what is a good name for a goldfish."**
   - **"Alexa, open Gemini"**, then ask questions one after another. Say **"stop"** when you're done.

There's nothing to publish and no review to wait for. The skill already works on every Echo on your Amazon account.

---

## How to ask

Always start with **"Alexa, ask Gemini…"** or **"Alexa, open Gemini"**. Without those words, plain Alexa answers instead.

After "ask Gemini", begin your question with one of these words:

**about · to · tell me · explain · what is · what are · who is · where is · when · why · how do I · how does · how many · can you**

Examples:
- "Alexa, ask Gemini **how do I** get red wine out of a carpet"
- "Alexa, ask Gemini **explain** compound interest simply"
- "Alexa, ask Gemini **tell me** a fun fact about octopuses"
- "Alexa, ask Gemini **about** the history of the Eiffel Tower"
- "Alexa, ask Gemini **to** suggest a dinner with chicken, rice and broccoli"

Gemini can't control smart-home devices, set timers or play music, and it doesn't know today's weather or news. Ask Alexa for those as usual.

---

## Something not working?

| What happens | What to do |
|---|---|
| Plain Alexa answers instead of Gemini | Start with "Alexa, **ask Gemini**…". In the test box, type `ask gemini …`. |
| "Sorry, I didn't catch that" | Start your question with one of the [words above](#how-to-ask). |
| "There was a problem with the requested skill's response" | Check that the endpoint in step 4 is the **short** address from **Domains**, ends in `/api/alexa`, and has the *wildcard certificate* option selected. Open that address in your browser. It should show "alexa-gemini is running". |
| Alexa says the skill "is not set up yet" | A setting is missing in Vercel. See [Changing a setting](#changing-a-setting). |
| "Gemini rejected the API key" | Your key was mistyped, or it was deleted. Make a new one in step 1 and update `GEMINI_API_KEY`. |
| "The free Gemini limit has been reached" | You've asked a lot in a short time. Wait a minute, or try tomorrow. |
| "Gemini took too long" | Try a shorter question. |
| "Gemini doesn't recognise the model name" | Delete the `GEMINI_MODEL` setting in Vercel, if you added one, and redeploy. |
| Your Echo says it can't find the skill | Check that the Echo uses the **same Amazon account** as the developer console, that Test is set to **Development**, and that the Echo's language matches the skill's locale. You can change it in the Alexa app under Devices → your Echo → Language. |
| The build fails with a complaint about the name "gemini" | In the JSON Editor, change `"invocationName": "gemini"` to `"my gemini"`. Save, build again, and then say "Alexa, ask **my Gemini**…". |

To see the actual error messages: in Vercel, open your project, then **Logs**.

### Changing a setting

1. In Vercel, open your project, then **Settings**, then **Environment Variables**.
2. Add or edit the setting, then save.
3. Go to **Deployments**. On the top deployment, click **⋯** and choose **Redeploy**.

Settings only take effect after a redeploy.

| Setting | Required | What it is |
|---|---|---|
| `GEMINI_API_KEY` | yes | your key from step 1 |
| `ALEXA_SKILL_ID` | yes | your Skill ID from step 2 (only your skill can use your server) |
| `GEMINI_MODEL` | no | which Gemini model to use. The default is `gemini-flash-lite-latest`, which is fast and free. To try a smarter but slower one, use `gemini-flash-latest`. |

---

## Questions

**Is it really free?**
Yes, as long as you don't turn on billing in Google AI Studio. The free tier has daily and per-minute limits, which are plenty for personal use. Google changes them from time to time, and you can see yours in AI Studio. Vercel's Hobby plan is free for personal, non-commercial use.

**Is it private?**
Only your skill can use your server, and every request is checked to really come from Amazon. Google may use questions sent through the free tier to improve its products, so don't ask about anything you'd want to keep private.

**Can my family use it?**
Yes, on any Echo registered to your Amazon account. To share it with other households, they should set up their own copy using this guide.

**Does it work in other languages?**
The question words are English only. The skill works with any English locale, such as UK, US, Australia, Canada or India, and answers use your locale's spelling and units.

**How do I get updates to this project?**
Your copy doesn't update itself. To get a newer version, delete the project in Vercel and follow step 3 again, then update the endpoint in step 4 if your address changed.

---

## How it works (for the curious)

```
You → Echo → Amazon → your Vercel function (api/alexa.js) → Gemini API
                         ↑ checks the request is really from Amazon and your skill
```

- `api/alexa.js`: the web address Alexa calls. Opening it in a browser shows a status page.
- `lib/skill.js`: handles each kind of request ("ask…", "open", "stop", help). It also keeps a short memory of the conversation, so follow-up questions work after "open Gemini".
- `lib/gemini.js`: calls the Gemini API.
- `lib/speech.js`: cleans the answer up so it sounds right when spoken.
- `interaction-model.json`: tells Alexa which phrases belong to this skill.

Developers can run the tests with `npm install && npm test`. They don't use the network or need any keys.

## License

MIT
