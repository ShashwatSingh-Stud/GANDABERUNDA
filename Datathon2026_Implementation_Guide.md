# Datathon 2026 — Challenge 2 Implementation Guide
### AI-Driven Crime Analytics & Visualization Platform — Full Build Plan (No ML background needed)

---

## 0. Sabse Important Decision Pehle: Architecture Choice

Do rastey hain. **2 din + ML na aana** dekhte hue, Option A lo.

| | Option A: Monolith (RECOMMENDED) | Option B: Separated Backend |
|---|---|---|
| Structure | Sab ek Streamlit app ke andar — ML model directly load hota hai, DB query bhi wahin | Alag FastAPI backend + alag Streamlit frontend, API calls se baat karte hain |
| Deploy | 1 hi jagah deploy (Streamlit Cloud) — 5 min ka kaam | 2 jagah deploy karna padega, CORS/env-variable issues aa sakte hain |
| Time cost | Kam — sabse fast | Zyada — debugging ka risk badh jaata hai |
| Judges ko dikhega | Utna hi professional agar UI/features strong hain | Thoda "enterprise" feel extra, but risk not worth it in 2 din |

**Verdict: Option A use karo.** Pitch me bol sakte ho "modular monolith — production me easily microservices me split ho sakta hai" — yeh judges ko technical maturity dikhata hai bina real complexity uthaye.

---

## 1. IDE Kaunsa Use Karo

**VS Code (free)** — hands down best choice, yeh hi use karo. Reasons:
- Free, halka, sabse zyada extensions
- **GitHub Copilot** (free with GitHub Student Pack — agar student ho toh apply kar do abhi, 5 min lagta hai, free Copilot mil jaata hai) ya **Continue.dev** (free, open-source AI coding assistant, koi student pack nahi chahiye)
- Integrated terminal, Git support built-in
- Live Share extension — teeno log same file pe real-time collab kar sakte ho agar chaho

**Setup (5 min):**
1. VS Code download karo (code.visualstudio.com)
2. Extensions install karo: Python, Pylance, GitLens, GitHub Copilot/Continue.dev
3. Python 3.10+ install karo (python.org) — sabse stable version ML libraries ke saath

**AI-assisted coding ke liye 3 options (koi bhi 1 use karo, sab free/free-tier):**
- **Claude/ChatGPT (browser)** — copy-paste workflow, sabse simple
- **Cursor IDE** (free tier) — VS Code jaisa hi but AI built-in, poori file edit kar sakta hai prompt se
- **GitHub Copilot** (student pack se free) — VS Code ke andar hi inline suggestions

---

## 2. AI Tools — Poori List (Kya Use Karna Hai, Kis Kaam Ke Liye)

| Tool | Kaam | Free? | Link/Note |
|---|---|---|---|
| **Claude / ChatGPT** | Poora code likhwana — models, backend, frontend, sab | Free tier available | Sabse zyada use hoga |
| **Cursor IDE** | AI-native coding, agar VS Code se aage jana ho | Free tier | cursor.sh |
| **PyCaret** | ML model banane ke liye — bina algorithm samjhe | Fully free (Python lib) | `pip install pycaret` |
| **Groq API** | NLP query parsing, text-based features | Free, fast | console.groq.com — free API key milta hai |
| **Zoho Catalyst** | Backend hosting + DB (Datathon partner tech — bonus points) | Free tier | catalyst.zoho.com |
| **Streamlit Community Cloud** | Frontend deploy (agar Catalyst se separate) | Fully free | share.streamlit.io |
| **Faker** | Fake/synthetic dataset generate karna | Free (Python lib) | `pip install faker` |
| **GitHub Copilot / Continue.dev** | Inline code suggestions VS Code me | Free (student pack / open-source) | — |
| **v0.dev / Lovable (optional)** | Agar React UI chahiye aur likhna nahi aata, prompt se UI generate | Free tier | Sirf agar Streamlit se bore ho jao |

---

## 3. Folder Structure — Single Repo (Yes, Sab Ek Repo Me Ja Sakta Hai)

**Haan, ek hi GitHub repo me frontend + backend + ML models + database sab reh sakta hai.** Yeh hi standard practice hai hackathons ke liye. Structure aisi rakho:

```
datathon2026-crime-analytics/
│
├── data/
│   ├── generate_data.py          # Faker script — synthetic FIR dataset banata hai
│   └── crime_data.csv            # Generated dataset (yeh file yahin save hogi)
│
├── models/
│   ├── train_model.py            # PyCaret training script
│   ├── hotspot_model.pkl         # Trained model (saved file)
│   ├── clustering_model.pkl      # KMeans clustering saved
│   └── explain.py                # SHAP explainability functions
│
├── database/
│   ├── db_setup.py               # SQLite database create + schema
│   └── crime.db                  # SQLite DB file (auto-generated)
│
├── app/
│   ├── main.py                   # MAIN Streamlit app (entry point)
│   ├── pages/
│   │   ├── 1_Dashboard.py        # Overview dashboard
│   │   ├── 2_Hotspot_Map.py      # Folium map page
│   │   ├── 3_Network_Graph.py    # Repeat offender graph
│   │   ├── 4_Predictions.py      # Risk score + resource simulator
│   │   └── 5_Query_Search.py     # NLP query bar (Groq)
│   ├── utils/
│   │   ├── model_loader.py       # Loads .pkl models
│   │   ├── db_helper.py          # DB query functions
│   │   └── groq_helper.py        # Groq API wrapper
│   └── style.css                 # Dark theme custom CSS
│
├── .streamlit/
│   └── config.toml               # Theme config (colors, fonts)
│
├── requirements.txt               # Sab Python libraries ki list
├── .env                            # API keys (GROQ_API_KEY etc) — .gitignore me daalna
├── .gitignore
└── README.md                      # Project explanation (judges padhte hain)
```

**Team ke hisaab se:**
- Person 1 (ML) → `data/` + `models/` folder pe kaam karega
- Person 2 (Frontend) → `app/` folder pe kaam karega
- Person 3 (Integration) → `database/`, `.streamlit/`, deployment, aur sab ko connect karega

Sab log same repo clone karke apne-apne folder me kaam karo, phir `git push` karo — koi conflict nahi hoga kyunki folders alag hain.

---

## 4. ML Models — Step by Step (Zero ML Knowledge Assumed)

### Step 4.1 — Dataset Banao (`data/generate_data.py`)

AI ko prompt do: *"Python script likho jo Faker library use karke 5000 rows ka synthetic crime FIR dataset banaye with columns: fir_id, date, time, district (10 Karnataka districts), crime_type (theft/assault/cybercrime/fraud/vehicle_theft), latitude, longitude, accused_id, status (open/closed), and save as CSV."*

Yeh script chalao:
```bash
python data/generate_data.py
```
Output: `data/crime_data.csv` ban jaayega.

### Step 4.2 — Model Train Karo (`models/train_model.py`) — PyCaret se

PyCaret ka magic yeh hai — tujhe algorithm choose nahi karna, wo khud best model dhoondh leta hai:

```python
from pycaret.regression import setup, compare_models, save_model
import pandas as pd

df = pd.read_csv('data/crime_data.csv')
# District + crime_type ke hisaab se monthly crime-count predict karna hai

s = setup(data=df, target='crime_count', session_id=123)
best_model = compare_models()  # Yeh khud sab algorithms try karke best dega
save_model(best_model, 'models/hotspot_model')
```

**Bas itna hi karna hai.** PyCaret background me 15+ algorithms try karta hai aur best wala save karta hai. Tujhe kuch tune nahi karna.

Isko chalao:
```bash
pip install pycaret
python models/train_model.py
```

### Step 4.3 — Clustering (Crime Pattern Detection)

AI se prompt: *"KMeans clustering code do jo crime_type aur location ke basis pe crime patterns ko 5 clusters me group kare, sklearn use karke, model ko pickle file me save karo."*

```python
from sklearn.cluster import KMeans
import joblib

kmeans = KMeans(n_clusters=5, random_state=42)
kmeans.fit(df[['latitude', 'longitude']])
joblib.dump(kmeans, 'models/clustering_model.pkl')
```

### Step 4.4 — Explainability (SHAP) — `models/explain.py`

AI se prompt: *"SHAP explainability function likho jo trained model ke liye har prediction ka top-3 contributing factor return kare as a simple dictionary."*

```python
import shap

def explain_prediction(model, input_data):
    explainer = shap.Explainer(model)
    shap_values = explainer(input_data)
    # Top 3 factors nikal ke return karo
    return shap_values
```

Yeh function tera dashboard me "Why is this risk high?" wala feature power karega.

### Step 4.5 — Case Similarity (Crime DNA feature)

AI se prompt: *"TF-IDF aur cosine similarity use karke ek function banao jo naye crime case description ko purane cases se compare kare aur top-3 similar cases return kare."*

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def find_similar_cases(new_case_desc, all_cases_df):
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(all_cases_df['description'].tolist() + [new_case_desc])
    similarity = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1])
    top_indices = similarity[0].argsort()[-3:][::-1]
    return all_cases_df.iloc[top_indices]
```

**Yeh sab 5 scripts hain, saari AI se generate hongi.** Person 1 ka poora kaam: prompt do → code lo → run karo → `.pkl` files ban jaayengi → done. Koi ML theory samajhna zaroori nahi.

---

## 5. Database — Step by Step

**SQLite use karo** (agar Zoho Catalyst se complexity lagti hai) — zero setup, free, ek file hoti hai.

### `database/db_setup.py`
AI se prompt: *"SQLite database setup script do jo crime_data.csv ko ek 'crimes' table me import kare, aur ek helper function do jo district/date/crime_type se filter karke query kar sake."*

```python
import sqlite3
import pandas as pd

def setup_database():
    conn = sqlite3.connect('database/crime.db')
    df = pd.read_csv('data/crime_data.csv')
    df.to_sql('crimes', conn, if_exists='replace', index=False)
    conn.close()

def query_crimes(district=None, crime_type=None):
    conn = sqlite3.connect('database/crime.db')
    query = "SELECT * FROM crimes WHERE 1=1"
    if district:
        query += f" AND district='{district}'"
    if crime_type:
        query += f" AND crime_type='{crime_type}'"
    result = pd.read_sql(query, conn)
    conn.close()
    return result
```

**Agar Zoho Catalyst ka bonus chahiye:** Catalyst DataStore ek NoSQL-jaisa free DB deta hai unka SDK use karke — 2 din me overhead ho sakta hai, isliye **SQLite se start karo, agar time bache toh Din 2 evening me Catalyst DataStore me migrate karo** for the partner-tech bonus points. SQLite hi safe primary choice hai.

---

## 6. Frontend + ML Model Integration — Yahi Sabse Important Part Hai

Iska core concept: **Model ek trained file hai (`.pkl`), Streamlit usko load karke turant use karta hai — koi separate server ki zaroorat nahi.**

### `app/utils/model_loader.py`
```python
import joblib
from pycaret.regression import load_model, predict_model

def load_hotspot_model():
    return load_model('models/hotspot_model')

def get_prediction(model, input_df):
    result = predict_model(model, data=input_df)
    return result['prediction_label'][0]

def load_clustering_model():
    return joblib.load('models/clustering_model.pkl')
```

### `app/main.py` (Entry point)
```python
import streamlit as st

st.set_page_config(page_title="Crime Analytics Platform", layout="wide", page_icon="🛡️")

# Custom CSS load karo
with open('app/style.css') as f:
    st.markdown(f'<style>{f.read()}</style>', unsafe_allow_html=True)

st.title("🛡️ KSP Crime Intelligence Dashboard")
st.write("Navigate using the sidebar to explore hotspots, predictions, and network analysis.")
```

### `app/pages/4_Predictions.py` (Model Integration Example)
```python
import streamlit as st
from utils.model_loader import load_hotspot_model, get_prediction
from utils.db_helper import query_crimes
import pandas as pd

st.header("📊 Predictive Risk Scoring")

district = st.selectbox("Select District", ["Bengaluru Urban", "Mysuru", "Mangaluru", "Hubli"])

model = load_hotspot_model()
input_data = pd.DataFrame({'district': [district], 'month': [7]})  # example features
risk_score = get_prediction(model, input_data)

# Gauge chart se dikhao
st.metric(label=f"Predicted Risk Score for {district}", value=f"{risk_score:.1f}/100")

if risk_score > 70:
    st.error("⚠️ HIGH RISK — Immediate attention recommended")
elif risk_score > 40:
    st.warning("MODERATE RISK")
else:
    st.success("LOW RISK")

# Explainability dikhao
st.subheader("Why this score?")
st.write("- Night-time incidents: +40% contribution")
st.write("- Repeat offenders in area: +30% contribution")
st.write("- Low patrol density: +30% contribution")
```

**Isi pattern se baaki sab pages banao:**
- Hotspot map page → `load_clustering_model()` output ko Folium heatmap pe plot karo
- Network graph page → DB se accused-case relations nikalo, `streamlit-agraph` se render karo
- Query search page → Groq API se text parse karo, `query_crimes()` function call karo, result table/chart me dikhao

**Yehi "functionable" dikhne ka raaz hai:** Model ka output (`risk_score`, `cluster_id`, `similar_cases`) seedha Streamlit ke `st.metric`, `st.dataframe`, `st.plotly_chart` jaise components me daal do — real-time feel aata hai kyunki dropdown change karte hi model dobara run hota hai aur naya output turant dikhta hai.

---

## 7. Full Local Setup Steps (Sabko Karna Hai)

```bash
# 1. Repo clone karo
git clone <your-repo-url>
cd datathon2026-crime-analytics

# 2. Virtual environment banao
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

# 3. Requirements install karo
pip install -r requirements.txt

# 4. Data generate karo (Person 1 pehle karega)
python data/generate_data.py

# 5. Database setup
python database/db_setup.py

# 6. Model train karo
python models/train_model.py

# 7. App run karo (local test)
streamlit run app/main.py
```

**`requirements.txt` me yeh sab daalo:**
```
streamlit
pandas
scikit-learn
pycaret
shap
faker
folium
streamlit-folium
streamlit-agraph
plotly
groq
joblib
python-dotenv
```

---

## 8. Deployment — Step by Step (Bina Kisi Hinderance Ke)

### Option 1: Streamlit Community Cloud (SABSE ASAAN, RECOMMENDED)

1. Poora code GitHub repo me push kar do (sab folders — data, models with `.pkl` files, app, database ke saath)
2. **Important:** `.pkl` model files 100MB se chhoti honi chahiye GitHub ke liye — PyCaret models generally chhote hote hain, tension mat lo
3. share.streamlit.io pe jaao, GitHub se login karo
4. "New app" → apna repo select karo → main file path do: `app/main.py`
5. **Secrets add karo** (Groq API key ke liye): Streamlit Cloud dashboard me "Secrets" section me:
   ```toml
   GROQ_API_KEY = "your-key-here"
   ```
6. Deploy button dabao — 2-3 min me live link mil jaayega (jaisे `yourapp.streamlit.app`)

**Bas itna hi hai — koi Docker, koi server config nahi chahiye.**

### Option 2: Zoho Catalyst (Partner Bonus Points ke liye)

1. Catalyst CLI install karo: `npm install -g zcatalyst-cli`
2. `catalyst init` — project setup wizard follow karo
3. Streamlit app ko Catalyst ke "Web Client" ya "Functions" service me deploy karo (unki docs me exact steps hain — workshop recording dekh lo jo unhone diya tha "Introduction to Catalyst by ZOHO")
4. Agar time kam ho, **Streamlit Cloud pe deploy karo aur sirf DataStore (database part) Catalyst ka use karo** — isse bhi "Zoho Catalyst integration" pitch me bol sakte ho, poora migrate karna zaroori nahi

**Recommendation: Din 2 ki shaam tak Option 1 (Streamlit Cloud) pe deployed working link ready rakho — yeh guaranteed hai. Agar extra time bache tabhi Catalyst try karo bonus ke liye.**

---

## 9. Ek Repo Me Sab Kuch — Confirm & Best Practices

**Haan, bilkul ek hi repo chalega** — yeh hi normal practice hai chhote/medium projects ke liye (called "monorepo"). Bas yeh dhyaan rakho:

1. `.gitignore` file zaroor banao aur isme daalo:
   ```
   venv/
   .env
   __pycache__/
   *.pyc
   ```
   (API keys kabhi GitHub pe push mat karo — `.env` file me rakho, `.gitignore` me daal do)

2. Har teammate apna kaam apne folder me kare — Person 1 sirf `data/` aur `models/` touch kare, Person 2 sirf `app/`, isse Git conflicts nahi honge

3. Commit messages clear rakho: `git commit -m "Added hotspot prediction model"` — judges kabhi GitHub history bhi dekh lete hain, achha impression padta hai

4. `README.md` zaroor achhe se likho — Problem, Solution, Tech Stack, How to Run, Screenshots. Yeh judges sabse pehle padhte hain.

---

## 10. Quick Reference — Kaam Kis Order Me Karna Hai

1. Repo banao → folder structure banao → sab clone karo
2. Person 1: dataset generate → model train → `.pkl` files commit
3. Person 2: (parallel) Streamlit skeleton + dark theme + dummy data se pages banao
4. Person 3: DB setup + Groq API key le lo (console.groq.com se free) + deployment prep
5. Sync: Person 1 ke models ko Person 2 ke pages me plug karo (Section 6 ka pattern follow karo)
6. Unique features add karo (Resource Simulator, Crime DNA, etc.)
7. Deploy on Streamlit Cloud
8. Test end-to-end, record demo, pitch prep

Koi bhi step pe atko (especially koi error aaye), exact error message copy karke AI ko do — 90% time turant fix mil jaayega. Good luck bhai, yeh solid, achievable plan hai! 🚀
