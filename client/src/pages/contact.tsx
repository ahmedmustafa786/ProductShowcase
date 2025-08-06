import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

const contactSchema = z.object({
  type: z.literal("contact"),
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
  industry: z.string().optional(),
  message: z.string().min(1, "Message is required"),
  inquiryType: z.string().default("general"),
  agreeToContact: z.boolean().refine(val => val === true, {
    message: "You must agree to receive communications",
  }),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function Contact() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      type: "contact",
      fullName: "",
      email: "",
      phone: "",
      company: "",
      jobTitle: "",
      industry: "",
      message: "",
      inquiryType: "general",
      agreeToContact: false,
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: ContactForm) => {
      const response = await apiRequest("POST", "/api/inquiries", {
        ...data,
        products: [],
        additionalServices: [],
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Message Sent",
        description: "Your message has been sent successfully. We'll get back to you within 24 hours.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/inquiries"] });
      form.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactForm) => {
    submitMutation.mutate(data);
  };

  const officeLocations = [
    {
      title: "Head Office - New York",
      address: ["123 Business Avenue, Suite 400", "New York, NY 10001"],
      phone: "+1 (555) 123-4567",
      isPrimary: true,
    },
    {
      title: "Regional Office - Los Angeles",
      address: ["456 Industrial Blvd, Floor 12", "Los Angeles, CA 90028"],
      phone: "+1 (555) 987-6543",
      isPrimary: false,
    },
    {
      title: "International - London",
      address: ["789 Commerce Street", "London, UK EC1A 1BB"],
      phone: "+44 20 1234 5678",
      isPrimary: false,
    },
  ];

  const quickLinks = [
    { icon: "📄", label: "Product Catalog", href: "/catalog" },
    { icon: "🏆", label: "Certifications", href: "#" },
    { icon: "🚚", label: "Shipping Info", href: "#" },
    { icon: "❓", label: "FAQ", href: "#" },
    { icon: "🔧", label: "Technical Support", href: "#" },
    { icon: "🤝", label: "Partnership", href: "#" },
  ];

  return (
    <div className="py-16 bg-white" data-testid="contact-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Contact Us
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get in touch with our team for personalized support and expert guidance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="space-y-8">
            {/* Contact Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Phone Contact */}
              <Card className="bg-primary text-white">
                <CardContent className="p-6 text-center">
                  <Phone className="mx-auto h-12 w-12 mb-4" />
                  <h3 className="text-xl font-bold mb-2">Call Us</h3>
                  <p className="mb-4">Speak with our sales team</p>
                  <div className="text-lg font-semibold">+1 (555) 123-4567</div>
                  <div className="text-sm mt-2 opacity-90">
                    <Clock className="inline h-4 w-4 mr-1" />
                    Mon-Fri, 9AM-6PM EST
                  </div>
                </CardContent>
              </Card>

              {/* Email Contact */}
              <Card className="bg-accent text-white">
                <CardContent className="p-6 text-center">
                  <Mail className="mx-auto h-12 w-12 mb-4" />
                  <h3 className="text-xl font-bold mb-2">Email Us</h3>
                  <p className="mb-4">Send us your inquiries</p>
                  <div className="text-lg font-semibold">sales@procatalog.com</div>
                  <div className="text-sm mt-2 opacity-90">
                    Response within 24 hours
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Office Locations */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-6">Office Locations</h3>
                
                <div className="space-y-6">
                  {officeLocations.map((office, index) => (
                    <div key={index}>
                      <h4 className={`font-semibold mb-2 ${office.isPrimary ? 'text-primary' : 'text-primary'}`}>
                        {office.title}
                      </h4>
                      <div className="text-gray-600 space-y-1">
                        {office.address.map((line, lineIndex) => (
                          <div key={lineIndex} className="flex items-center">
                            <MapPin className={`h-4 w-4 text-gray-400 mr-3 ${lineIndex > 0 ? 'invisible' : ''}`} />
                            <span>{line}</span>
                          </div>
                        ))}
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 text-gray-400 mr-3" />
                          <span>{office.phone}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-4">Quick Links</h3>
                <div className="grid grid-cols-2 gap-4">
                  {quickLinks.map((link, index) => (
                    <Link key={index} href={link.href}>
                      <div className="flex items-center text-primary hover:text-primary/80 font-medium transition-colors cursor-pointer">
                        <span className="mr-2">{link.icon}</span>
                        {link.label}
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-6">Send us a Message</h3>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-full-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="jobTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Job Title</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-job-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address *</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input type="tel" {...field} data-testid="input-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company</FormLabel>
                          <FormControl>
                            <Input {...field} data-testid="input-company" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="inquiryType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Inquiry Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-inquiry-type">
                              <SelectValue placeholder="Select inquiry type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="general">General Inquiry</SelectItem>
                            <SelectItem value="product">Product Information</SelectItem>
                            <SelectItem value="technical">Technical Support</SelectItem>
                            <SelectItem value="partnership">Partnership Opportunity</SelectItem>
                            <SelectItem value="custom">Custom Solution</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Please provide details about your inquiry..."
                            rows={5}
                            {...field}
                            data-testid="textarea-message"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="agreeToContact"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-agree-contact"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel className="text-sm text-gray-600">
                            I agree to receive communications from ProCatalog and understand that I can unsubscribe at any time.{" "}
                            <a href="#" className="text-primary hover:underline">
                              Privacy Policy
                            </a>
                          </FormLabel>
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={submitMutation.isPending}
                    data-testid="button-send-message"
                  >
                    {submitMutation.isPending ? (
                      "Sending..."
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-gray-500 text-center">
                    We'll get back to you within 24 hours
                  </p>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
