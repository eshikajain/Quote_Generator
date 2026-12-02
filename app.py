
from flask import Flask, render_template, request, jsonify, flash, redirect, url_for
from pymongo import MongoClient
from bson.objectid import ObjectId
from dotenv import load_dotenv
from datetime import datetime, timezone
from pathlib import Path
import requests
import os

# Load environment variables from the same folder as app.py
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env", override=True)

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "change-this-secret-key")

# MongoDB connection
MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise ValueError("MONGO_URI is missing in .env file")

client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db = client["QuoteGenerator"]
quotes_collection = db["quotes"]


# Home page
@app.route("/")
def home():
    history = list(
        quotes_collection.find().sort("created_at", -1)
    )

    return render_template("index.html", history=history)


# Generate quote using external API
@app.route("/api/generate", methods=["POST"])
def generate_quote():

    try:
        response = requests.get(
            "https://dummyjson.com/quotes/random",
            timeout=10
        )

        response.raise_for_status()
        data = response.json()

        quote_data = {
            "quote": data["quote"],
            "author": data["author"],
            "is_favorite": False,
            "created_at": datetime.now(timezone.utc)
        }

        result = quotes_collection.insert_one(quote_data)

        quote_data["_id"] = str(result.inserted_id)
        quote_data["created_at"] = quote_data["created_at"].isoformat()

        return jsonify({
            "success": True,
            "quote": quote_data
        })

    except requests.RequestException:
        return jsonify({
            "success": False,
            "message": "Unable to fetch quote. Please try again."
        }), 502

    except Exception as e:
        print("Generation error:", e)

        return jsonify({
            "success": False,
            "message": "Something went wrong."
        }), 500


# Toggle favorite status
@app.route("/api/favorite/<quote_id>", methods=["POST"])
def toggle_favorite(quote_id):

    if not ObjectId.is_valid(quote_id):
        return jsonify({"success": False, "message": "Invalid quote ID"}), 400

    quote = quotes_collection.find_one({"_id": ObjectId(quote_id)})

    if not quote:
        return jsonify({"success": False, "message": "Quote not found"}), 404

    new_status = not quote.get("is_favorite", False)

    quotes_collection.update_one(
        {"_id": ObjectId(quote_id)},
        {"$set": {"is_favorite": new_status}}
    )

    return jsonify({
        "success": True,
        "is_favorite": new_status
    })


# Delete one quote
@app.route("/api/delete/<quote_id>", methods=["DELETE"])
def delete_quote(quote_id):

    if not ObjectId.is_valid(quote_id):
        return jsonify({"success": False, "message": "Invalid quote ID"}), 400

    result = quotes_collection.delete_one({
        "_id": ObjectId(quote_id)
    })

    if result.deleted_count == 0:
        return jsonify({"success": False, "message": "Quote not found"}), 404

    return jsonify({"success": True})


# Clear complete history
@app.route("/api/clear", methods=["DELETE"])
def clear_history():

    quotes_collection.delete_many({})

    return jsonify({
        "success": True,
        "message": "Quote history cleared!"
    })


# Run application
if __name__ == "__main__":
    app.run(debug=True)
