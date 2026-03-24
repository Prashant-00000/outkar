import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Users, HardHat, Building2, Wrench } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-surface py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="z-10">
            <div className="inline-block bg-primary text-darkBase font-bold px-4 py-1 border-2 border-darkBase shadow-solid-sm mb-6">
              #1 DIGITAL MARKETPLACE
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight mb-6">
              India's <span className="text-primary relative inline-block">
                #1
                <svg className="absolute w-full h-3 -bottom-2 left-0 text-darkBase" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 15 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" />
                </svg>
              </span>
              <br/>Outkar
            </h1>
            <p className="text-xl text-stone-600 mb-8 max-w-lg font-medium">
              Connecting skilled tradespeople with contractors and homeowners. Stop waiting at the chowk—find work and hire talent directly from your phone.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/workers" className="btn-primary flex items-center gap-2 group">
                Hire Workers
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/jobs" className="btn-secondary">
                Find Work
              </Link>
            </div>
          </div>
          
          <div className="relative z-10 lg:h-[600px] flex items-center justify-center">
            {/* Abstract Graphic representing construction/tech */}
            <div className="absolute inset-0 bg-stone-200 shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] rounded-sm border-4 border-darkBase transform rotate-3"></div>
            <div className="absolute inset-0 bg-primary opacity-20 transform -rotate-3 rounded-sm"></div>
            
            <div className="relative z-20 flex flex-col gap-6 p-8 w-full max-w-md">
              <div className="card-industrial transform -translate-x-4 hover:translate-x-0 transition-transform">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-display font-bold text-lg">Mason Required</div>
                  <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 border border-green-800">₹800/day</span>
                </div>
                <p className="text-sm text-stone-500 mb-4">Mumbai, Maharashtra • 3 Weeks</p>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 rounded-full bg-stone-300 border-2 border-white"></div>
                    <div className="w-8 h-8 rounded-full bg-stone-400 border-2 border-white"></div>
                  </div>
                  <span className="text-xs font-bold">2/5 Hired</span>
                </div>
              </div>

              <div className="card-industrial transform translate-x-4 hover:translate-x-0 transition-transform bg-darkBase text-white border-primary">
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 bg-primary rounded flex items-center justify-center text-darkBase">
                    <HardHat size={24} />
                  </div>
                  <div>
                    <div className="font-display font-bold">Ramesh Kumar</div>
                    <div className="text-sm text-stone-400">Expert Electrician</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary border-y-4 border-darkBase py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-around gap-8 text-center">
          <div>
            <div className="text-4xl md:text-5xl font-display font-bold text-darkBase">10,000+</div>
            <div className="font-bold text-darkBase/80 uppercase tracking-widest text-sm mt-2">Active Workers</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-display font-bold text-darkBase">500+</div>
            <div className="font-bold text-darkBase/80 uppercase tracking-widest text-sm mt-2">Contractors</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-display font-bold text-darkBase">50+</div>
            <div className="font-bold text-darkBase/80 uppercase tracking-widest text-sm mt-2">Cities</div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold mb-4">How it <span className="text-accent underline decoration-4 underline-offset-4">Works</span></h2>
            <p className="text-stone-500 font-medium max-w-2xl mx-auto">Simple, transparent, and direct connecting process for both sides of the marketplace.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-16">
            {/* Worker Flow */}
            <div className="card-industrial border-l-8 border-l-primary">
              <div className="flex items-center gap-3 mb-8">
                <HardHat className="text-primary" size={32} />
                <h3 className="text-2xl font-display font-bold">For Workers</h3>
              </div>
              <ul className="space-y-6">
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded bg-darkBase text-white flex items-center justify-center font-bold shrink-0">1</div>
                  <div>
                    <h4 className="font-bold text-lg">Create Profile</h4>
                    <p className="text-stone-600 text-sm">Sign up with OTP, add your skills, expected wage, and location.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded bg-darkBase text-white flex items-center justify-center font-bold shrink-0">2</div>
                  <div>
                    <h4 className="font-bold text-lg">Browse & Apply</h4>
                    <p className="text-stone-600 text-sm">Find suitable jobs in your city and apply with one click.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded bg-darkBase text-white flex items-center justify-center font-bold shrink-0">3</div>
                  <div>
                    <h4 className="font-bold text-lg">Get Hired</h4>
                    <p className="text-stone-600 text-sm">Contractor reviews and hires you directly based on your stats.</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Employer Flow */}
            <div className="card-industrial border-l-8 border-l-accent">
              <div className="flex items-center gap-3 mb-8">
                <Building2 className="text-accent" size={32} />
                <h3 className="text-2xl font-display font-bold">For Employers</h3>
              </div>
              <ul className="space-y-6">
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded bg-darkBase text-white flex items-center justify-center font-bold shrink-0">1</div>
                  <div>
                    <h4 className="font-bold text-lg">Post a Job</h4>
                    <p className="text-stone-600 text-sm">Describe the requirement, skill needed, and daily wage.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded bg-darkBase text-white flex items-center justify-center font-bold shrink-0">2</div>
                  <div>
                    <h4 className="font-bold text-lg">Review Applicants</h4>
                    <p className="text-stone-600 text-sm">See workers who applied, check their ratings and experience.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded bg-darkBase text-white flex items-center justify-center font-bold shrink-0">3</div>
                  <div>
                    <h4 className="font-bold text-lg">Select & Contact</h4>
                    <p className="text-stone-600 text-sm">Shortlist the best fits and get their contact details immediately.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-darkBase text-white py-20 border-t-8 border-primary">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Ready to get started?</h2>
          <p className="text-stone-400 text-xl mb-10 font-medium">Join the thousands already using Outkar to find quality work and workers.</p>
          <Link to="/login" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4">
            Join the Network
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
