import os
from flask import Flask, jsonify
from flask_cors import CORS
from routes.prediction import api
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 10*1024*1024
CORS(app, resources={r'/api/*': {'origins': os.getenv('FRONTEND_ORIGINS','http://localhost:5173,http://127.0.0.1:5173').split(',')}})
app.register_blueprint(api)
@app.errorhandler(413)
def too_large(e):
    return jsonify(error='Image exceeds 10 MB'),413
if __name__ == '__main__':
    app.run(host='127.0.0.1',port=int(os.getenv('PORT','5000')),debug=False)
