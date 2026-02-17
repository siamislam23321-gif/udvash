<meta name='viewport' content='width=device-width, initial-scale=1'/><script>import express from "express";
import bodyParser from "body-parser";
import fetch from "node-fetch";

const app = express();
const PORT = process.env.PORT || 3000;

/* ========= CONFIG ========= */
const GITHUB_USER = "YOUR_GITHUB_USERNAME";   // তোমার GitHub ইউজারনেম
const REPO = "YOUR_REPO_NAME";                // রিপো নাম
const BRANCH = "main";                        // ব্রাঞ্চ
const FILE_PATH = "index.html";               // আপডেট করার ফাইল
const TOKEN = process.env.GITHUB_TOKEN || "YOUR_GITHUB_TOKEN";
/* ========================== */

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

/* ===== Admin Form ===== */
app.get("/", (req, res) => {
  res.send(`
    <h2>📂 Add Link to SSC Drive</h2>
    <form method="POST" action="/add-link">
      <input name="name" placeholder="Link Name (প্রয়োজনমত)" required><br><br>
      <input name="url" placeholder="URL (ভিডিও / PDF / Drive লিঙ্ক)" required><br><br>
      <input name="toggle" placeholder="Unique Toggle ID" required><br><br>
      <button type="submit">➕ Add Link</button>
    </form>
  `);
});

/* ===== Add Link Handler ===== */
app.post("/add-link", async (req, res) => {
  const { name, url, toggle } = req.body;
  const apiUrl = `https://api.github.com/repos/${GITHUB_USER}/${REPO}/contents/${FILE_PATH}`;

  try {
    /* Get existing file */
    const fileRes = await fetch(apiUrl, {
      headers: {
        Authorization: `token ${TOKEN}`,
        Accept: "application/vnd.github+json"
      }
    });

    if (!fileRes.ok) return res.send("❌ index.html fetch করা যায়নি");

    const fileData = await fileRes.json();
    const oldHTML = Buffer.from(fileData.content, "base64").toString("utf-8");

    /* New Link block */
    const linkBlock = `
<!-- Link: ${name} -->
<div class="folder" onclick="toggle('${toggle}')">📁 ${name}</div>
<div class="sub" id="${toggle}">
  <div class="file">
    <a href="${url}" target="_blank">⬇ Open / Download</a>
  </div>
</div>
`;

    const newHTML = oldHTML.replace("</body>", `${linkBlock}\n</body>`);
    const encoded = Buffer.from(newHTML).toString("base64");

    /* Update GitHub file */
    const updateRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `token ${TOKEN}`,
        "Content-Type": "application/json",
        Accept: "application/vnd.github+json"
      },
      body: JSON.stringify({
        message: `Add link: ${name}`,
        content: encoded,
        sha: fileData.sha,
        branch: BRANCH
      })
    });

    if (updateRes.ok) {
      res.send(`✅ ${name} যোগ হয়েছে! <br><a href="/">Back</a>`);
    } else {
      const err = await updateRes.json();
      res.send(`❌ Error: <pre>${JSON.stringify(err, null, 2)}</pre>`);
    }
  } catch (e) {
    res.send("❌ Server Error: " + e.message);
  }
});

/* ===== Start Server ===== */
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});</script>