from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from db.models import Lab

SEED_LABS: list[tuple[int, str]] = [
    (1, "Probability"),
    (2, "Probability: Simple Prediction"),
    (3, "Conditional Probability"),
    (4, "The Perceptron"),
    (5, "Training a Simple Perceptron"),
    (6, "LLM Architecture Anatomy"),
    (7, "The Transformer and Attention Mechanisms"),
    (8, "Prompting Techniques"),
    (9, "Zero-Shot Prompting"),
    (10, "Few-Shot Structured Output"),
    (11, "Chain-of-Thought"),
    (12, "System Instruction Build"),
    (13, "Free APIs and Integration: The Complete Digital Twin"),
    (14, "The 5 Universal API Components"),
    (15, "The Messages List In Depth / GroqClient Wrapper Class"),
    (16, "String Surgery: Teaching Your Digital Twin to Read"),
    (17, "Context Window Management: How Your Twin Manages Its Working Memory"),
    (18, "Embeddings Deep Dive: Teaching Your Twin to Understand Meaning"),
    (19, "RAG 101: Your Digital Twin Finally Gets Its Memory"),
    (20, "Building AI Agents: Giving Your Twin Tools"),
    (21, "Testing Your AI: Evals for Your Digital Twin"),
    (22, "Guardrails: Building a Safe Digital Twin"),
    (23, "Red Teaming: Attacking Your Own Twin"),
    (24, "Production-Grade Agents: Making Your Twin Reliable"),
    (25, "Frontend UI: A Streamlit Chat App for Your Twin"),
    (26, "Deployment: Putting Your Twin Online"),
    (27, "Storytelling: Telling the Story of Your Twin"),
    (28, "Demo Day: Best Practices for a Live AI Demo"),
    (29, "WhatsApp Business API: Your Twin on WhatsApp"),
    (30, "Building with Antigravity: Pairing with an AI Agent"),
]


def seed_labs(session: Session) -> None:
    for lab_id, title in SEED_LABS:
        stmt = insert(Lab).values(id=lab_id, title=title)
        stmt = stmt.on_conflict_do_update(index_elements=[Lab.id], set_={"title": stmt.excluded.title})
        session.execute(stmt)
    session.commit()
