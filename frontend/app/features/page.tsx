"use client";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, MapPin, IdCard, Users } from "lucide-react";
import Header from "@/components/Header"
import Footer from "@/components/Footer";

export default function CrimeAnalysisPage() {
  const features = [
    {
      icon: <Brain className="h-8 w-8 text-indigo-600" />,
      title: "Image Generation from Descriptions",
      desc: "Use AI to generate realistic crime scene visuals or suspect sketches directly from textual descriptions.",
    },
    {
      icon: <MapPin className="h-8 w-8 text-green-600" />,
      title: "Regional Crime Insights",
      desc: "Access detailed, location-based crime data and hotspot visualization for enhanced situational awareness.",
    },
    {
      icon: <IdCard className="h-8 w-8 text-orange-500" />,
      title: "Identity Extraction from Documents",
      desc: "Leverage government-issued documents like Aadhaar to identify individuals residing in a specific region.",
    },
    {
      icon: <Users className="h-8 w-8 text-blue-600" />,
      title: "AI Image Comparison for Suspect Matching",
      desc: "Use advanced vision models to compare images and generate a ranked list of potential suspects.",
    },
  ];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 text-gray-900 py-16 px-6">
        <section className="max-w-6xl mx-auto text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-pink-600"
          >
            Crime Analysis & Suspect Detection System
          </motion.h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Empowering law enforcement through AI-driven insights, regional data analytics, and intelligent image matching.
          </p>
        </section>

        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto"
        >
          {features.map((feature, i) => (
            <Card
              key={i}
              className="bg-white border border-gray-200 rounded-2xl shadow-md hover:shadow-lg transition-all duration-300"
            >
              <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold mb-2 text-gray-800">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </CardContent>
            </Card>
          ))}
        </motion.section>

        <div className="mt-12 flex justify-center">
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2 rounded-xl shadow-md">
            Explore System
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
