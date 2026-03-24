import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { User, MapPin, Briefcase, IndianRupee, MessageSquare } from "lucide-react";
import RatingStars from "../components/common/RatingStars";
import Badge from "../components/common/Badge";
import SkeletonCard from "../components/common/SkeletonCard";

const WorkerProfilePage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [worker, setWorker] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [newScore, setNewScore] = useState(5);
  const [newReview, setNewReview] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    const fetchWorkerData = async () => {
      try {
        const workerRes = await api.get(`/workers/${id}`);
        setWorker(workerRes.data.worker);
        
        const targetUserId = workerRes.data.worker.userId;
        const rRes = await api.get(`/ratings/user/${targetUserId}`);
        setRatings(rRes.data.ratings);
        setAvgRating(rRes.data.averageRating);
      } catch (err) {
        console.error("Failed to fetch worker profile", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchWorkerData();
  }, [id]);

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!newScore) return;
    setSubmittingRating(true);
    try {
      await api.post("/ratings", {
        rateeId: worker.userId,
        score: newScore,
        review: newReview
      });
      const rRes = await api.get(`/ratings/user/${worker.userId}`);
      setRatings(rRes.data.ratings);
      setAvgRating(rRes.data.averageRating);
      setShowRatingForm(false);
      setNewReview("");
      setNewScore(5);
    } catch (err) {
      console.error("Failed to submit rating", err);
      alert("Failed to submit rating");
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-6 py-8"><SkeletonCard /></div>;
  if (!worker) return <div className="max-w-4xl mx-auto py-20 text-center"><h2 className="text-3xl font-bold font-display">Not Found</h2></div>;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
      <div className="card-industrial relative overflow-hidden">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 bg-stone-200 border-4 border-darkBase rounded-xl overflow-hidden shadow-solid-sm">
            {worker.photoUrl ? (
              <img src={worker.photoUrl} alt="profile" className="w-full h-full object-cover" />
            ) : (
              <User size={64} className="m-auto h-full text-stone-400" />
            )}
          </div>
          <div className="flex-grow">
            <h1 className="text-3xl font-display font-bold mb-2">{worker.user.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <RatingStars rating={avgRating} size={20} />
              <span className="font-bold">{avgRating}</span>
              <span className="text-stone-500 text-sm">({ratings.length} reviews)</span>
            </div>
            <div className="flex gap-4 mb-4">
              <div className="flex items-center gap-1"><MapPin size={16}/> {worker.city}</div>
              <div className="flex items-center gap-1"><Briefcase size={16}/> {worker.experience} yrs</div>
              <div className="flex items-center gap-1"><IndianRupee size={16}/> {worker.dailyWage}/day</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card-industrial">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-display font-bold text-xl">Ratings & Reviews</h3>
          {user && user.id !== worker.userId && (
            <button onClick={() => setShowRatingForm(!showRatingForm)} className="font-bold text-primary">
              Toggle Review Form
            </button>
          )}
        </div>
        
        {showRatingForm && (
          <form onSubmit={handleSubmitRating} className="mb-6 border-2 p-4">
            <input type="number" min="1" max="5" value={newScore} onChange={e => setNewScore(parseInt(e.target.value))} className="input-industrial mb-2" placeholder="Score 1-5" />
            <textarea value={newReview} onChange={e => setNewReview(e.target.value)} className="input-industrial mb-4" placeholder="Review"></textarea>
            <button type="submit" className="btn-primary">Submit</button>
          </form>
        )}

        {ratings.map(r => (
          <div key={r.id} className="border-b-2 pb-4 mb-4">
            <div className="font-bold">{r.rater.name}</div>
            <div>Score: {r.score}/5</div>
            <p>{r.review}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
export default WorkerProfilePage;
