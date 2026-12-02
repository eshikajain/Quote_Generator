# ✨ Quote Generator with History

A web-based Quote Generator built using **Python Flask, MongoDB, HTML, CSS, and JavaScript**. It fetches random inspirational quotes from an external API and stores them in MongoDB, allowing users to manage their personal quote collection.

## 🚀 Features

- **Generate Random Quotes:** Fetch random quotes using the DummyJSON Quotes API.
- **Quote History:** Automatically save generated quotes in MongoDB.
- **Favorite Quotes:** Mark and unmark your favorite quotes.
- **Copy Quote:** Copy quotes to the clipboard with one click.
- **Search Quotes:** Search saved quotes by quote text or author.
- **Filter Quotes:** View all, favorite, or recent quotes.
- **Delete Quotes:** Remove individual quotes from history.
- **Clear History:** Delete all saved quotes.
- **Responsive UI:** Clean and user-friendly interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework |
| MongoDB | Database |
| PyMongo | MongoDB connectivity |
| HTML5 | Page structure |
| CSS3 | Styling and layout |
| JavaScript | Interactive functionality |
| Requests | API integration |
| DummyJSON API | Random quote source |

## 📁 Project Structure

```text
Quote_Generator/
│
├── app.py
├── requirements.txt
├── .env
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Quote_Generator.git
cd Quote_Generator
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory:

```env
MONGO_URI=mongodb://localhost:27017/
SECRET_KEY=your-secret-key
```

Make sure MongoDB is installed and running locally.

### 5. Run the Application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

## 🗄️ Database

**Database:** `QuoteGenerator`  
**Collection:** `quotes`

Each saved quote contains:

- `_id` – Unique quote ID
- `quote` – Quote content
- `author` – Quote author
- `is_favorite` – Favorite status
- `created_at` – Date and time of creation

## 🌐 API Used

**DummyJSON Random Quotes API**

```text
https://dummyjson.com/quotes/random
```

The API provides random quotes along with their authors.

## 🔮 Future Enhancements

- User registration and login
- Personal quote collections
- Download quotes as images
- Share quotes on social media
- Dark mode

## 👩‍💻 Author

**Eshika Jain**

B.E. Information Technology

## 📄 License

This project is developed for educational and learning purposes.
