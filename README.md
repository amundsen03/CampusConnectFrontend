# CampusConnect

This README explains how to run the project.

CampusConnect is a chatbot for students at INN University. You can ask it questions about studying at INN (for example exams, the library, parking or the canteen), and it searches through our knowledge files and answers you. It works in both Norwegian and English.

The project has two parts:
- The backend is a server written in Python (FastAPI). It handles the searching and generates the answer.
- The frontend is a Chrome extension. This is the part you actually interact with. It shows up as a small owl button in the corner of the website, and you can also click the extension icon to open a popup.

There are two ways to run it. The first one is the easiest, so we recommend starting there.

# Option 1 - Use the extension with our server

The extension is already set up to talk to the server we have running on Render, and our own Groq API key is already set on that server. That means you do not have to install anything or add a key of your own. You only have to load the extension into Chrome:

1. Open Chrome and go to `chrome://extensions/`
2. Turn on Developer mode (the toggle in the top right corner)
3. Click Load unpacked
4. Select the `Extension` folder
5. Click the extension icon in the toolbar, or the owl button in the bottom right of any website, and ask it a question

You can try for example "When does the library open?" or "Når er åpningstidene til biblioteket?".

One thing to be aware of: our server runs on the free plan on Render, which means it goes to sleep when it is not being used. Because of this, the first question can take around 30 to 60 seconds before you get an answer, since the server has to start up first. After that it responds quickly. If you would rather not wait for our server, you can run the backend yourself, which is Option 2.

# Option 2 - Run the backend on your own machine

For this you need Python 3.11 (we used 3.11.9) and Chrome. You also need a Groq API key for the full answers, but we explain that further down.

Open a terminal in the backend folder and run the following:

```bash
cd CampusConnectBackend-main

# create a virtual environment (recommended, but not required)
python3 -m venv venv
source venv/bin/activate          #on Windows: venv\Scripts\activate

# install the dependencies
pip install --upgrade pip
pip install -r requirements.txt

# start the server
uvicorn server:app --host 127.0.0.1 --port 8000 --reload
```

We use a virtual environment so the project keeps its own package versions and does not interfere with the rest of your machine. It is not strictly required, but on some systems pip refuses to install globally, so the venv is the easiest way to get it working.

When it starts you should see something like `[RAG] Built 149 chunks ...` in the terminal. That means it loaded the knowledge files correctly.

To check that the server is running, you can open `http://127.0.0.1:8000/health` in the browser, or run:

```bash
curl http://127.0.0.1:8000/health
```

It should respond with `"ok": true` and report that it found 22 knowledge files and 149 chunks. You can also test the chat directly with:

```bash
curl -X POST http://127.0.0.1:8000/chat -H "Content-Type: application/json" -d '{"message":"When does the library open?"}'
```

To make the extension use your own server instead of ours:
1. Load the extension as described in Option 1
2. Click the extension icon and open the settings in the popup
3. Change the Server URL to `http://127.0.0.1:8000`
4. Save. The extension now uses your local server.

## About the Groq key

The backend uses a language model (llama-3.3-70b) through Groq to write the answers. The key is read from the `GROQ_API_KEY` environment variable, and we did not put it in the code itself for security reasons.

If you use Option 1 (our server on Render), you do not have to think about this at all. Our key is already set on that server, so you get the full answers right away.

You only need your own key if you run the backend locally (Option 2). And even then it is optional: without a key the server still works, it just takes the most relevant paragraphs from the knowledge files and shows those directly. The answers look a bit more fragmented, but you can still see that everything works.

If you want to run it locally with the full model, you can get a free key like this:

1. Go to https://console.groq.com and create an account (you can sign in with Google)
2. Open API Keys and click Create API Key
3. Copy the key, and set it in the terminal before you start the server:

```bash
export GROQ_API_KEY="paste-your-key-here"        # Mac/Linux
$env:GROQ_API_KEY="paste-your-key-here"           # Windows PowerShell
```

Then start the server as normal with `uvicorn server:app --host 127.0.0.1 --port 8000 --reload`.

## How to test it

- Check that `/health` shows ok with 22 files and 149 chunks
- Ask a question in Norwegian and it should answer in Norwegian
- Ask a question in English and it should answer in English
- Ask a follow-up question without repeating the topic, since it remembers the context within the same session
- Try both the popup and the owl widget

## If something does not work

- The first answer takes a long time: the Render server is waking up, so wait 30 to 60 seconds, or run the backend locally
- The extension cannot reach the server: check the Server URL in the popup settings
- It says `uvicorn: command not found`: you probably forgot to activate the virtual environment (`source venv/bin/activate`) before installing
- The answers look fragmented: that is the fallback when there is no key, and it is not a bug
- Python gives errors: make sure you are using Python 3.11
