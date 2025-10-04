from flask import Flask, render_template, request, jsonify
app = Flask(__name__, static_folder='static', template_folder='templates')

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/estimates', methods=['GET', 'POST'])
def estimates():
    # This endpoint supports:
    # - GET : render the estimates page (client-side JS does calculations)
    # - POST (JSON): receive {"items":[{"name":"Item A","value":123.45}, ...]} and return totals
    if request.method == 'POST':
        data = request.get_json(silent=True) or {}
        items = data.get('items', [])
        try:
            total = sum(float(item.get('value', 0) or 0) for item in items)
        except Exception:
            total = 0
        return jsonify({"total": total, "items": items})
    return render_template('estimates.html', items=None, total=0)

@app.route('/about')
def about():
    return render_template('about.html')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)