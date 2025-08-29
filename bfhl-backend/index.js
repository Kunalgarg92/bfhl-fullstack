require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const ResponseModel = require("./models/response");

const app = express();
app.use(bodyParser.json());

// --- MongoDB Connection ---
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB Connected"))
.catch((err) => console.error("❌ MongoDB Error:", err));

// --- Helper: alternating caps reverse ---
function alternatingCapsReverse(str) {
  let reversed = str.split("").reverse().join("");
  let result = "";
  for (let i = 0; i < reversed.length; i++) {
    result += i % 2 === 0 
      ? reversed[i].toUpperCase() 
      : reversed[i].toLowerCase();
  }
  return result;
}

// --- API Route ---
app.post("/bfhl", async (req, res) => {
  try {
    const { data, full_name, dob, email, roll_number } = req.body;

    if (!data || !full_name || !dob || !email || !roll_number) {
      return res.status(400).json({ is_success: false, message: "Missing required fields" });
    }

    let evenNumbers = [];
    let oddNumbers = [];
    let alphabets = [];
    let specialChars = [];
    let sum = 0;

    data.forEach(item => {
      if (!isNaN(item)) {
        let num = parseInt(item, 10);
        if (num % 2 === 0) {
          evenNumbers.push(item.toString());
        } else {
          oddNumbers.push(item.toString());
        }
        sum += num;
      } else if (/^[a-zA-Z]+$/.test(item)) {
        alphabets.push(item.toUpperCase());
      } else {
        specialChars.push(item);
      }
    });

    const concatString = alternatingCapsReverse(alphabets.join(""));

    const responseData = {
      is_success: true,
      user_id: `${full_name.toLowerCase().replace(/\s+/g, "_")}_${dob}`,
      full_name,
      dob,
      email,
      roll_number,
      odd_numbers: oddNumbers,
      even_numbers: evenNumbers,
      alphabets: alphabets,
      special_characters: specialChars,
      sum: sum.toString(),
      concat_string: concatString,
      input: data
    };

    // Save to DB
    const dbEntry = new ResponseModel(responseData);
    await dbEntry.save();

    res.status(200).json(responseData);

  } catch (err) {
    res.status(500).json({
      is_success: false,
      message: err.message
    });
  }
});

// --- Start Server ---
const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
