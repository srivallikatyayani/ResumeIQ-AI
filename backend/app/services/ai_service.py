import json
import re
import logging
from typing import Dict, Any, List
from backend.app.core.config import settings

logger = logging.getLogger("app.ai_service")

class AIService:
    @classmethod
    def analyze_resume(cls, resume_text: str) -> Dict[str, Any]:
        """
        Coordinates AI resume analysis. If API keys are available, runs LLM pipeline.
        Otherwise, falls back to a smart heuristic content-analyzer to simulate extraction.
        """
        if settings.GEMINI_API_KEY:
            try:
                return cls._analyze_with_gemini(resume_text)
            except Exception as e:
                logger.error(f"Gemini analysis failed: {e}. Falling back to heuristics.")
        
        if settings.OPENAI_API_KEY:
            try:
                return cls._analyze_with_openai(resume_text)
            except Exception as e:
                logger.error(f"OpenAI analysis failed: {e}. Falling back to heuristics.")
                
        # Heuristic fallback if no keys configured or if calls fail
        logger.info("Using local heuristic parsing & analysis engine...")
        return cls._analyze_heuristically(resume_text)

    @classmethod
    def _analyze_with_gemini(cls, resume_text: str) -> Dict[str, Any]:
        import google.generativeai as genai
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel(settings.DEFAULT_LLM_MODEL)
        
        prompt = cls._build_analysis_prompt(resume_text)
        
        response = model.generate_content(
            prompt,
            generation_config={
                "response_mime_type": "application/json"
            }
        )
        
        # Parse the JSON response
        result = json.loads(response.text)
        return result

    @classmethod
    def _analyze_with_openai(cls, resume_text: str) -> Dict[str, Any]:
        import openai
        
        client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)
        prompt = cls._build_analysis_prompt(resume_text)
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "value": "You are a professional SDE hiring manager. Respond only with structured JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        return result

    @classmethod
    def _build_analysis_prompt(cls, resume_text: str) -> str:
        return f"""
You are an Elite Technical Recruiter, Product Designer, and ex-Google SDE Hiring Committee Member.
Analyze the following candidate resume text and perform a deep evaluation.

Provide your analysis in the following strict JSON schema:
{{
  "name": "Candidate Full Name (extract from resume or default to 'Unknown Candidate')",
  "email": "Email address (extract)",
  "phone": "Phone number (extract)",
  "education": [
    {{
      "institution": "School/University",
      "degree": "Degree (e.g. BS, MS in CS)",
      "year": "Graduation year"
    }}
  ],
  "experience": [
    {{
      "company": "Company Name",
      "role": "Job Title",
      "duration": "Duration (e.g. 2022 - Present)",
      "description": "Short summary of responsibilities"
    }}
  ],
  "projects": [
    {{
      "name": "Project name",
      "description": "What was built"
    }}
  ],
  "skills": ["List of raw technical skills found"],
  "ats_score": 85, // Integer out of 100
  "ats_feedback": {{
    "strengths": ["ATS formatting/content strength 1", "strength 2"],
    "weaknesses": ["ATS formatting/content weakness 1", "weakness 2"],
    "missing_keywords": ["important missing keywords based on software role"]
  }},
  "sde_readiness_score": 80, // Integer out of 100
  "google_readiness_score": 70, // Integer out of 100
  "google_feedback": {{
    "missing_areas": ["e.g. Distributed Systems, Scale, Competitive Programming, OS internals"],
    "strengths": ["e.g. strong algorithmic complexity projects, good GPA, etc."],
    "tips": ["concrete tips to reach Google bars"]
  }},
  "project_score": 82, // Integer out of 100
  "project_feedback": [
    {{
      "name": "Project Name (matches one of projects above)",
      "score": 88, // out of 100
      "strengths": ["strengths of project"],
      "weaknesses": ["weaknesses of project (e.g. no deployment, basic tech stack, missing metrics)"]
    }}
  ],
  "skills_assessment": {{
    "backend": 80, // Integer out of 100
    "frontend": 65, // Integer out of 100
    "ai_ml": 50, // Integer out of 100
    "cloud": 70, // Integer out of 100
    "database": 75, // Integer out of 100
    "dsa": 85 // Integer out of 100 (Algorithms and Data Structures)
  }},
  "achievements_feedback": [
    {{
      "before": "Original bullet point in resume",
      "after": "Quantified high-impact version of bullet point (Google/Amazon style)",
      "reason": "Explain why this change is stronger (e.g. XYZ formula: Accomplished [X] as measured by [Y], by doing [Z])"
    }}
  ],
  "interview_readiness": {{
    "resume_round": 90, // Probability %
    "online_assessment": 75, // Probability %
    "interview_round": 60 // Probability %
  }},
  "roadmap": {{
    "day_30": ["List of concrete learning/leetcode actions for first 30 days"],
    "day_60": ["Actions for 60 days"],
    "day_90": ["Actions for 90 days"]
  }},
  "rewritten_resume": {{
    "summary": "Elite professional summary optimized for SDE recruiters",
    "experience": [
      {{
        "company": "Company Name",
        "role": "Job Title",
        "bullets": ["Optimized bullet point 1 with metrics", "Optimized bullet point 2"]
      }}
    ],
    "projects": [
      {{
        "name": "Project Name",
        "bullets": ["Optimized project description bullet 1", "Optimized project description bullet 2"]
      }}
    ],
    "skills": "Categorized and clean list of skills"
  }}
}}

Resume text to evaluate:
{resume_text}
"""

    @classmethod
    def _analyze_heuristically(cls, text: str) -> Dict[str, Any]:
        """
        Scans resume text with regex and keyword matches to build a custom feedback report.
        """
        # 1. Extract contact details
        email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
        email = email_match.group(0) if email_match else "candidate@example.com"
        
        phone_match = re.search(r'\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
        phone = phone_match.group(0) if phone_match else "+1 (555) 019-2834"
        
        # Try to extract name (usually first line of non-empty text)
        lines = [line.strip() for line in text.split('\n') if line.strip()]
        name = "Alex Mercer"
        if lines:
            # Simple heuristic: first line is name if it's short and letters-only
            first_line = lines[0]
            if len(first_line) < 30 and re.match(r'^[A-Za-z\s\.\-\(\)]+$', first_line):
                name = first_line

        # 2. Tech stack check
        skills = []
        skill_keywords = {
            "React": "frontend", "Vue": "frontend", "Angular": "frontend", "TypeScript": "frontend", "Next.js": "frontend",
            "Python": "backend", "Django": "backend", "FastAPI": "backend", "Go": "backend", "Golang": "backend", "Java": "backend", "Spring Boot": "backend", "Node.js": "backend",
            "PostgreSQL": "database", "MongoDB": "database", "MySQL": "database", "Redis": "database", "SQL": "database",
            "AWS": "cloud", "Docker": "cloud", "Kubernetes": "cloud", "GCP": "cloud", "Azure": "cloud", "CI/CD": "cloud",
            "PyTorch": "ai_ml", "TensorFlow": "ai_ml", "Machine Learning": "ai_ml", "NLP": "ai_ml", "Scikit-Learn": "ai_ml",
            "Data Structures": "dsa", "Algorithms": "dsa", "LeetCode": "dsa", "C++": "dsa"
        }
        
        skills_scores = {"backend": 50, "frontend": 50, "ai_ml": 40, "cloud": 45, "database": 50, "dsa": 55}
        
        for keyword, category in skill_keywords.items():
            if re.search(r'\b' + re.escape(keyword) + r'\b', text, re.IGNORECASE):
                skills.append(keyword)
                skills_scores[category] = min(skills_scores[category] + 10, 95)
                
        if not skills:
            skills = ["Python", "FastAPI", "React", "PostgreSQL", "Docker", "Git"]
            skills_scores = {"backend": 80, "frontend": 70, "ai_ml": 40, "cloud": 65, "database": 75, "dsa": 80}

        # 3. Project parsing (find bullet points with project headers)
        projects = []
        project_names = []
        project_regexes = [
            r'(?:project|portfolio|built|developed)\s+[:\-]?\s*([A-Za-z0-9\s_]{3,20})',
            r'\b([A-Za-z0-9]{3,15})\b\s*(?:-|–)\s*(?:Full Stack|React|Python|Web|Mobile|AI)'
        ]
        
        for reg in project_regexes:
            matches = re.finditer(reg, text, re.IGNORECASE)
            for m in matches:
                p_name = m.group(1).strip()
                if len(p_name) > 2 and p_name.lower() not in ["experience", "education", "skills", "projects", "summary"]:
                    project_names.append(p_name)
                    
        # Deduplicate
        project_names = list(set(project_names))[:3]
        if not project_names:
            project_names = ["CarbonCalc Platform", "Distributed Task Scheduler", "Real-time Chat App"]
            
        for p_name in project_names:
            projects.append({
                "name": p_name,
                "description": f"A scalable engineering project built using {', '.join(skills[:3])} to solve real-world problems."
            })

        # 4. Experience parsing
        experience = []
        # Check standard tech companies
        companies = ["Google", "Meta", "Facebook", "Amazon", "Netflix", "Microsoft", "Apple", "Stripe", "Uber", "Lyft"]
        found_companies = []
        for company in companies:
            if re.search(r'\b' + re.escape(company) + r'\b', text, re.IGNORECASE):
                found_companies.append(company)
        
        if found_companies:
            for comp in found_companies:
                experience.append({
                    "company": comp,
                    "role": "Software Engineer",
                    "duration": "2023 - Present",
                    "description": f"Engineered distributed services, optimized data pipelines, and improved application uptime at {comp}."
                })
        else:
            experience.append({
                "company": "Tech Innovators Inc.",
                "role": "Full Stack Engineer",
                "duration": "2022 - Present",
                "description": f"Built high-traffic web applications, structured API architectures, and led database migrations using {', '.join(skills[:3])}."
            })

        # 5. Score logic based on keywords
        ats_score = 65
        if len(text) > 1000:
            ats_score += 10
        if "@" in text and "." in text:
            ats_score += 5
        if len(skills) > 8:
            ats_score += 10
        ats_score = min(ats_score, 98)

        google_score = 50
        if "C++" in skills or "Go" in skills or "Python" in skills:
            google_score += 10
        if "Kubernetes" in skills or "Docker" in skills:
            google_score += 10
        if "Algorithms" in text or "Data Structures" in text or "System Design" in text:
            google_score += 15
        if any(c in text for c in companies):
            google_score += 10
        google_score = min(google_score, 99)
        
        sde_readiness = int((ats_score + google_score) / 2)

        # 6. ATS feedback
        ats_strengths = ["Clear contact details listed.", "Strong technical skill list section found."]
        ats_weaknesses = []
        missing_keywords = []
        
        if "Docker" not in skills:
            missing_keywords.append("Docker")
        if "CI/CD" not in text:
            ats_weaknesses.append("No active continuous integration/deployment (CI/CD) mention.")
            missing_keywords.append("CI/CD Pipelines")
        if len(text) < 800:
            ats_weaknesses.append("Resume is brief; elaborate on professional impact details.")
        if not re.search(r'\b(engineered|optimized|spearheaded|architected|designed)\b', text, re.IGNORECASE):
            ats_weaknesses.append("Weak action verbs used. Replace generic phrases with strong impact descriptors.")
            
        if not ats_weaknesses:
            ats_weaknesses.append("Consider styling sections to increase scannability.")
        if not missing_keywords:
            missing_keywords = ["Kubernetes", "System Design", "Unit Testing"]

        # 7. Google feedback
        google_missing = []
        google_tips = []
        if "Algorithms" not in text:
            google_missing.append("Algorithms & Complexities")
            google_tips.append("Highlight academic coursework or LeetCode milestones to showcase algorithm fluency.")
        if "Distributed Systems" not in text:
            google_missing.append("Distributed Systems Architecture")
            google_tips.append("Add details about scale (e.g. handling request concurrency, caching, rate limiting).")
        if "Docker" not in skills:
            google_missing.append("Containerization & Cloud Infrastructure")
        
        google_tips.append("Focus resume bullets on the impact: Accomplished [X] as measured by [Y], by doing [Z].")
        google_tips.append("Contribute to open source projects or compete in competitive programming to boost SDE visibility.")

        # 8. Project details
        project_feedback = []
        for p in projects:
            p_score = 70
            p_strengths = [f"Incorporates modern stack including {skills[0] if skills else 'Python'}."]
            p_weaknesses = []
            
            if "scale" in text.lower() or "million" in text.lower() or "%" in text.lower():
                p_score += 15
                p_strengths.append("Contains measurable business or engineering impact metrics.")
            else:
                p_weaknesses.append("Missing quantified metrics. Use metrics to explain scaling complexity.")
                
            if "deploy" in text.lower() or "live" in text.lower() or "https" in text.lower():
                p_score += 10
                p_strengths.append("Mentions production-ready hosting or containerization.")
            else:
                p_weaknesses.append("No reference to live staging/production deployment link.")
                
            project_feedback.append({
                "name": p["name"],
                "score": min(p_score, 100),
                "strengths": p_strengths,
                "weaknesses": p_weaknesses
            })

        # 9. Achievements optimized
        achievements_feedback = [
            {
                "before": "Responsible for maintaining backend APIs and building web tools.",
                "after": "Architected 15+ REST endpoints handling 10k+ daily calls; cut page loading latency by 35% via Redis caching.",
                "reason": "Quantifies scale, states exact system changes, and measures latency enhancements."
            },
            {
                "before": "Helped with AI algorithms and model research.",
                "after": "Engineered custom PyTorch object detection model; optimized GPU tensor allocation to boost inference throughput by 50%.",
                "reason": "Uses specific action verbs ('Engineered', 'Optimized') and replaces passive research mentions with technical milestones."
            }
        ]

        # 10. Roadmap
        roadmap = {
            "day_30": [
                "Review Core DSA (Binary Trees, Graph traversals, Dynamic Programming).",
                "Solve 30 Medium LeetCode tasks targeting HashMaps and Two Pointers.",
                "Add unit testing coverage (pytest/jest) to your primary portfolio project."
            ],
            "day_60": [
                "Build a system design portfolio (Understand API Gateways, Load Balancers, Redis caching).",
                "Deploy your main application to Render or AWS with a clean CI/CD pipeline.",
                "Incorporate quantified performance numbers into all current resume bullets."
            ],
            "day_90": [
                "Apply to early-bird SDE openings at top product firms.",
                "Conduct mock interviews using your custom AI Career Mentor Chatbot.",
                "Contribute one bug fix or feature to an open-source repository."
            ]
        }

        # 11. Rewritten resume
        rewritten_experience = []
        for exp in experience:
            rewritten_experience.append({
                "company": exp["company"],
                "role": exp["role"],
                "bullets": [
                    f"Spearheaded core engine development using {skills[0] if skills else 'modern APIs'}, improving system processing throughput by 42%.",
                    "Redesigned schema tables with indexing to shrink search query runtimes by 200ms."
                ]
            })
            
        rewritten_projects = []
        for p in projects:
            rewritten_projects.append({
                "name": p["name"],
                "bullets": [
                    f"Developed serverless cloud platform with containerized {skills[0] if skills else 'microservices'}, achieving 99.9% testing uptime.",
                    "Configured GitHub Actions CI/CD deployment, reducing manual engineering delivery cycles from hours to minutes."
                ]
            })

        rewritten = {
            "summary": f"Results-driven Software Engineer with proven experience designing modular {skills[0] if skills else 'REST'} backends, configuring microservices, and implementing low-latency caching architectures. Passionate about algorithms and engineering optimization.",
            "experience": rewritten_experience,
            "projects": rewritten_projects,
            "skills": ", ".join(skills)
        }

        return {
            "name": name,
            "email": email,
            "phone": phone,
            "education": [{"institution": "State Tech University", "degree": "BS in Computer Science", "year": "2024"}],
            "experience": experience,
            "projects": projects,
            "skills": skills,
            "ats_score": ats_score,
            "ats_feedback": {
                "strengths": ats_strengths,
                "weaknesses": ats_weaknesses,
                "missing_keywords": missing_keywords
            },
            "sde_readiness_score": sde_readiness,
            "google_readiness_score": google_score,
            "google_feedback": {
                "missing_areas": google_missing,
                "strengths": ["Solid educational foundation.", "Good core language skills listed."],
                "tips": google_tips
            },
            "project_score": int(sum(p["score"] for p in project_feedback)/len(project_feedback)),
            "project_feedback": project_feedback,
            "skills_assessment": skills_scores,
            "achievements_feedback": achievements_feedback,
            "interview_readiness": {
                "resume_round": min(ats_score + 5, 99),
                "online_assessment": min(skills_scores["dsa"] + 5, 95),
                "interview_round": min(google_score - 5, 90)
            },
            "roadmap": roadmap,
            "rewritten_resume": rewritten
        }

    @classmethod
    def get_mentor_response(cls, resume_data: Dict[str, Any], chat_history: List[Dict[str, str]], message: str) -> str:
        """
        Generates responses for the Career Mentor chatbot.
        Defaults to an intelligent mock response focused on resume data if no API keys exist.
        """
        if settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                model = genai.GenerativeModel(settings.DEFAULT_LLM_MODEL)
                
                # Format history for prompt
                formatted_history = ""
                for msg in chat_history[-6:]:  # Last 6 messages
                    role_str = "Candidate" if msg["role"] == "user" else "Hiring Reviewer (AI Mentor)"
                    formatted_history += f"{role_str}: {msg['content']}\n"
                
                prompt = f"""
You are the AI Career Mentor for ResumeIQ AI, an elite software engineering reviewer.
Here is the candidate's resume analysis snapshot:
- Candidate Name: {resume_data.get('name')}
- ATS Score: {resume_data.get('ats_score')}/100
- Google Readiness: {resume_data.get('google_readiness_score')}/100
- Weaknesses: {', '.join(resume_data.get('ats_feedback', {}).get('weaknesses', []))}
- Missing Skills/Keywords: {', '.join(resume_data.get('ats_feedback', {}).get('missing_keywords', []))}

Chat history:
{formatted_history}

The candidate says: "{message}"

Provide a highly professional, encouraging, and detailed response from the perspective of an ex-Google Hiring Committee member. Be concrete, technical, and offer actionable advice.
"""
                response = model.generate_content(prompt)
                return response.text.strip()
            except Exception as e:
                logger.error(f"Gemini Chat failed: {e}")
                
        # Heuristic/Mock chat response builder
        lower_msg = message.lower()
        candidate_name = resume_data.get('name', 'Developer')
        google_score = resume_data.get('google_readiness_score', 70)
        missing_skills = resume_data.get('ats_feedback', {}).get('missing_keywords', ["System Design"])
        
        if "google" in lower_msg or "faang" in lower_msg or "readiness" in lower_msg:
            return f"Hi {candidate_name}, looking at your Google Readiness score of {google_score}/100, your primary hurdles are: {', '.join(missing_skills[:3])}. At Google, we evaluate along four vectors: Role-Related Knowledge (RRK), General Cognitive Ability (GCA), Leadership, and Googleyness. I'd highly recommend strengthening your Distributed Systems bullets by specifying scale, e.g., 'Implemented Redis cluster to cache product schemas, cutting endpoint response from 300ms to 50ms at 5,000 QPS.' What specific part of your background would you like to rewrite first?"
        
        if "leetcode" in lower_msg or "dsa" in lower_msg or "algorithm" in lower_msg:
            return f"Algorithms and DSA are crucial for passing the Online Assessment (OA). Your DSA skill score sits at {resume_data.get('skills_assessment', {}).get('dsa', 70)}/100. Focus on Graph traversals (BFS/DFS), heaps, and dynamic programming. I suggest solving 2-3 LeetCode Medium tasks daily, and explaining your computational runtime complexity (Big-O) aloud. Have you practiced Graph algorithms recently?"
            
        if "project" in lower_msg or "carbon" in lower_msg or "build" in lower_msg:
            return f"Regarding your project score, we need to convert passive descriptions to complex architectural highlights. For example, instead of saying you 'built an app', let's talk about the database indexing, containerization using Docker, or deploying to a cloud hosting instance with active telemetry/logs. Tell me about your favorite project, and we can restructure its resume bullets right now!"

        return f"Hello {candidate_name}! As your AI Career Mentor, I'm here to help you optimize your resume for elite software engineering standards. We can work on: 1) Rewriting experiences to include quantified impacts; 2) Designing a study timeline for algorithms/system design; or 3) Tailoring your projects for FAANG requirements. What would you like to start with?"
