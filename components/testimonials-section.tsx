import { Card, CardContent } from "@/components/ui/card"
import { Star, Quote } from "lucide-react"

const testimonials = [
  {
    name: "Aarav S.",
    role: "Student",
    feedback: "I finally asked my question without fear. Love this app!",
    rating: 5,
    subject: "Mathematics",
  },
  {
    name: "Priya M.",
    role: "Teacher",
    feedback: "Amazing platform to connect with students and help them learn better.",
    rating: 5,
    subject: "Physics",
  },
  {
    name: "Rahul K.",
    role: "Student",
    feedback: "The flashcards feature helped me ace my exams. Highly recommended!",
    rating: 5,
    subject: "Chemistry",
  },
  {
    name: "Sneha R.",
    role: "Teacher",
    feedback: "The anonymous chat feature creates a safe space for shy students to ask questions.",
    rating: 5,
    subject: "Biology",
  },
  {
    name: "Arjun P.",
    role: "Student",
    feedback: "Notes sharing saved me so much time. Great quality content from teachers.",
    rating: 5,
    subject: "Computer Science",
  },
  {
    name: "Kavya L.",
    role: "Student",
    feedback: "AI answers are surprisingly accurate and help me understand concepts quickly.",
    rating: 5,
    subject: "English",
  },
]

export function TestimonialsSection() {
  return (
    <section id="about" className="py-16 px-4 sm:px-6 lg:px-8 bg-card/30">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-4">
            Loved by{" "}
            <span className="text-transparent bg-gradient-to-r from-primary to-accent bg-clip-text">
              students and teachers
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of learners and educators who are already experiencing the power of EduBridge.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-muted-foreground" />
                </div>

                <p className="text-foreground mb-4 leading-relaxed">"{testimonial.feedback}"</p>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                  <div className="text-xs text-primary font-medium bg-primary/10 px-2 py-1 rounded">
                    {testimonial.subject}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <p className="text-lg text-muted-foreground mb-6">Ready to transform your learning experience?</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Card className="border-primary/50 bg-primary/5 hover:bg-primary/10 transition-colors duration-300">
              <CardContent className="p-6 text-center">
                <h3 className="font-heading font-semibold text-lg mb-2">For Students</h3>
                <p className="text-muted-foreground text-sm mb-4">Ask doubts, access notes, practice with flashcards</p>
                <div className="text-2xl font-bold text-primary">Free Forever</div>
              </CardContent>
            </Card>

            <Card className="border-accent/50 bg-accent/5 hover:bg-accent/10 transition-colors duration-300">
              <CardContent className="p-6 text-center">
                <h3 className="font-heading font-semibold text-lg mb-2">For Teachers</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Connect with students, share knowledge, earn rewards
                </p>
                <div className="text-2xl font-bold text-accent">Join Today</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
