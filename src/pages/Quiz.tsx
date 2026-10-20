import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { quizQuestions, calculateResults } from "@/data/quiz";
import { villas } from "@/data/villas";

const QuizPage = () => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ReturnType<typeof calculateResults> | null>(null);

  const handleAnswer = (questionId: string, value: string) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    if (step < quizQuestions.length - 1) {
      setTimeout(() => setStep(step + 1), 300);
    } else {
      setTimeout(() => setResult(calculateResults(newAnswers)), 500);
    }
  };

  const matchedVillas = result
    ? villas.filter((v) => v.archetype === result.primary || v.secondaryArchetype === result.primary || v.archetype === result.secondary)
    : [];

  if (result) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="pt-20 md:pt-24 section-padding">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <p className="text-label mb-6">Your Taste Profile</p>
            <h1 className="text-editorial-lg mb-4">
              {result.primary}
              {result.secondary && <span className="text-muted-foreground"> with {result.secondary}</span>}
            </h1>
            <p className="text-body-refined text-muted-foreground max-w-lg mx-auto mb-16 italic">
              "{result.description}"
            </p>

            <p className="text-label mb-8">Your Recommended Villas</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              {matchedVillas.slice(0, 4).map((villa) => (
                <Link key={villa.id} to={`/villa/${villa.id}`} className="group hover-lift">
                  <div className="image-reveal aspect-[4/3] mb-4">
                    <img src={villa.image} alt={villa.name} className="w-full h-full object-cover" loading="lazy" width={1200} height={700} />
                  </div>
                  <span className="text-label">{villa.archetype}</span>
                  <h3 className="font-serif text-lg mt-1">{villa.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{villa.location}, {villa.country}</p>
                </Link>
              ))}
            </div>

            <div className="mt-16 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/explore" className="bg-primary text-primary-foreground px-7 py-3.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
                Explore All Villas
              </Link>
              <button onClick={() => { setStep(0); setAnswers({}); setResult(null); }} className="border border-border px-7 py-3.5 rounded-xl text-sm font-semibold hover:bg-secondary transition-colors">
                Retake Quiz
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const question = quizQuestions[step];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 md:pt-24 section-padding min-h-screen flex flex-col justify-center">
        <div className="max-w-2xl mx-auto w-full">
          <div className="flex items-center gap-2 mb-12">
            {quizQuestions.map((_, i) => (
              <div key={i} className={`h-0.5 flex-1 transition-colors duration-500 ${i <= step ? "bg-foreground" : "bg-border"}`} />
            ))}
          </div>

          <p className="text-label mb-4">Question {step + 1} of {quizQuestions.length}</p>
          <h2 className="text-editorial-md mb-12 animate-fade-in" key={question.id}>{question.question}</h2>

          <div className="flex flex-col gap-3 animate-fade-in" key={`opts-${question.id}`}>
            {question.options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAnswer(question.id, option.value)}
                className={`text-left p-5 border rounded-xl transition-all duration-300 hover:border-foreground/30 hover:bg-secondary ${
                  answers[question.id] === option.value ? "border-foreground bg-secondary" : "border-border"
                }`}
              >
                <span className="text-body-refined">{option.label}</span>
              </button>
            ))}
          </div>

          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="text-label mt-8 opacity-50 hover:opacity-100 transition-opacity">
              ← Previous
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
