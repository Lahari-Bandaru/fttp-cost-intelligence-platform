from flask import Flask, request, jsonify
from flask_cors import CORS
from pipeline.main_pipeline import run_pipeline

app = Flask(__name__)
CORS(app)

@app.route("/estimate", methods=["POST"])
def estimate():
    try:
        data = request.json
        result = run_pipeline(data)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)