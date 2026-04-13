import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { User, MapPin, Briefcase, IndianRupee, MessageSquare, CheckCircle, Star } from "lucide-react";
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
      {/* Header Profile Card */}
      <div className="card-industrial relative overflow-hidden shadow-md">
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
          <div className="w-32 h-32 md:w-40 md:h-40 shrink-0 bg-stone-200 border-4 border-darkBase rounded-xl overflow-hidden shadow-solid-sm">
            {worker.photoUrl ? (
              <img src={worker.photoUrl} alt="profile" className="w-full h-full object-cover" />
            ) : (
              <User size={64} className="m-auto h-full text-stone-400" />
            )}
          </div>
          <div className="flex-grow space-y-3">
            <div>
              <h1 className="text-4xl font-display font-bold flex items-center justify-center md:justify-start gap-2">
                {worker.user.name}
                {worker.verificationStatus === 'VERIFIED' && (
                  <CheckCircle size={28} className="text-green-600 drop-shadow-sm" title="Verified Worker" />
                )}
              </h1>
              {worker.verificationStatus === 'VERIFIED' && (
                <span className="text-sm font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded border border-green-300">
                  Government ID Verified
                </span>
              )}
            </div>
            
            <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
              <RatingStars rating={avgRating} size={24} />
              <span className="font-bold text-lg">{avgRating}</span>
              <span className="text-stone-500 font-medium">({ratings.length} reviews)</span>
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-4">
              <div className="flex items-center gap-1 font-medium"><MapPin size={18} className="text-primary"/> {worker.city}</div>
              <div className="flex items-center gap-1 font-medium"><Briefcase size={18} className="text-primary"/> {worker.experience} yrs</div>
              <div className="flex items-center gap-1 font-medium"><IndianRupee size={18} className="text-primary"/> {worker.dailyWage}/day</div>
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
              {worker.skills.map(s => <Badge key={s} variant="primary">{s}</Badge>)}
            </div>
          </div>
        </div>
      </div>

      {/* Ratings Section */}
      <div className="card-industrial shadow-sm border-t-8 border-t-primary">
        <div className="flex justify-between items-center mb-8 border-b-2 border-stone-100 pb-4">
          <div>
            <h3 className="font-display font-bold text-2xl flex items-center gap-2">
              <Star className="text-primary" /> Ratings & Reviews
            </h3>
            <p className="text-stone-500 font-medium mt-1">What employers are saying</p>
          </div>
          {user && user.id !== worker.userId && (
            <button onClick={() => setShowRatingForm(!showRatingForm)} className="btn-primary text-sm shadow-solid-sm">
              Write a Review
            </button>
          )}
        </div>
        
        {showRatingForm && (
          <form onSubmit={handleSubmitRating} className="mb-8 bg-stone-50 border-2 border-stone-200 p-6 rounded-xl relative">
            <h4 className="font-bold text-lg mb-4">Leave your review</h4>
            <div className="mb-4">
              <label className="block text-sm font-bold text-darkBase mb-1">Star Rating (1-5)</label>
              <input type="number" min="1" max="5" value={newScore} onChange={e => setNewScore(parseInt(e.target.value))} className="input-industrial max-w-[100px]" placeholder="Score 1-5" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-bold text-darkBase mb-1">Your Feedback</label>
              <textarea value={newReview} onChange={e => setNewReview(e.target.value)} className="input-industrial min-h-[100px]" placeholder="Share your experience working with them..."></textarea>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowRatingForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={submittingRating} className="btn-primary">
                {submittingRating ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-6">
          {ratings.length === 0 ? (
            <div className="text-center py-8 text-stone-500 font-medium border-2 border-dashed border-stone-200 rounded-xl">
              No reviews yet. Be the first to review!
            </div>
          ) : (
             ratings.map(r => (
              <div key={r.id} className="border-2 border-stone-100 p-6 rounded-xl hover:border-stone-300 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-bold text-lg font-display">{r.rater.name}</div>
                  <RatingStars rating={r.score} size={16} />
                </div>
                <p className="text-stone-600 leading-relaxed font-medium">{r.review}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
export default WorkerProfilePage;
