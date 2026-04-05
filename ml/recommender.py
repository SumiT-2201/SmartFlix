import sys
import json
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os

def load_data(file_path):
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Dataset not found at {file_path}")
    df = pd.read_csv(file_path)
    df.fillna('', inplace=True)
    df['tags'] = df['genres'].str.replace(', ', ' ') + " " + df['keywords'].str.replace(', ', ' ')
    df['tags'] = df['tags'].str.lower()
    return df

def generate_similarity_matrix(df):
    cv = CountVectorizer(stop_words='english', max_features=5000)
    vectors = cv.fit_transform(df['tags']).toarray()
    similarity = cosine_similarity(vectors)
    return similarity

class MovieRecommender:
    def __init__(self, data_path='movies.csv'):
        dir_path = os.path.dirname(os.path.realpath(__file__))
        full_path = os.path.join(dir_path, data_path)
        self.df = load_data(full_path)
        self.similarity_matrix = generate_similarity_matrix(self.df)
        
    def recommend(self, movie_title, top_n=5):
        matches = self.df[self.df['title'].str.lower() == movie_title.lower()]
        
        if matches.empty:
            return {"error": f"Movie '{movie_title}' not found in the dataset."}
            
        movie_index = matches.index[0]
        distances = self.similarity_matrix[movie_index]
        movies_list = sorted(list(enumerate(distances)), reverse=True, key=lambda x: x[1])[1:top_n+1]
        
        recommendations = []
        for i in movies_list:
            recommended_title = self.df.iloc[i[0]]['title']
            recommendations.append(recommended_title)
            
        return {"data": recommendations}

if __name__ == "__main__":
    if len(sys.argv) > 1:
        target_movie = " ".join(sys.argv[1:])
        recommender = MovieRecommender()
        results = recommender.recommend(target_movie)
        print(json.dumps(results))
    else:
        print(json.dumps({"error": "No movie title provided."}))
