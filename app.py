from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import io
import base64
import numpy as np
import matplotlib
matplotlib.use('Agg') # Use non-interactive backend
import matplotlib.pyplot as plt
from scipy.cluster.hierarchy import dendrogram, fcluster
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load pickle file
linked = joblib.load("dendrogram_model.pkl")

@app.get("/")
def home():
    return {"message": "Dendrogram API Running"}

@app.get("/dendrogram")
def get_dendrogram():
    # Generate Plot
    fig = plt.figure(figsize=(10, 6))
    
    # Customizing the dendrogram for a dark theme look
    plt.style.use('dark_background')
    ax = plt.gca()
    ax.set_facecolor('#0a0a0c') # Match frontend var(--bg-primary)
    fig.patch.set_facecolor('#0a0a0c')
    
    dendrogram(
        linked,
        orientation='top',
        distance_sort='descending',
        show_leaf_counts=True
    )
    
    # Remove borders
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['bottom'].set_color('#3f3f46')
    ax.spines['left'].set_color('#3f3f46')
    ax.tick_params(colors='#a1a1aa')
    
    # Save to buffer
    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight', dpi=150)
    plt.close(fig)
    buf.seek(0)
    
    # Encode to base64
    image_base64 = base64.b64encode(buf.read()).decode('utf-8')

    return {
        "linkage_matrix": linked.tolist(),
        "image_base64": image_base64
    }

class PredictionInput(BaseModel):
    Height: float
    Weight: float

@app.post("/predict")
def predict_cluster(data: PredictionInput):
    # Original data used for the dendrogram
    original_data = np.array([
        [170, 65],
        [172, 67],
        [168, 63],
        [190, 95],
        [192, 98],
        [188, 92]
    ])
    
    # Extract flat clusters (assuming 2 main clusters based on the data distribution)
    cluster_labels = fcluster(linked, 2, criterion='maxclust')
    
    # New data point
    new_point = np.array([data.Height, data.Weight])
    
    # Calculate Euclidean distances to all original points
    distances = np.linalg.norm(original_data - new_point, axis=1)
    
    # Find the index of the closest point
    closest_index = int(np.argmin(distances))
    
    # Assign the cluster of the closest point
    predicted_cluster = int(cluster_labels[closest_index])
    
    return {
        "predicted_cluster": predicted_cluster,
        "closest_original_point": original_data[closest_index].tolist(),
        "distance": float(distances[closest_index])
    }