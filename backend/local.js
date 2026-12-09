require("dotenv").config();

const app = require("./server");
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`NO LIMITS DOCS API running on http://localhost:${PORT}`);
});
