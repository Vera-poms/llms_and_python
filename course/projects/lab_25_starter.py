%%writefile app.py
import streamlit as st

st.set_page_config(page_title="...")

PROFILE = {
    "name": "Ada",
}


def ask_twin(question: str) -> str:
    raise NotImplementedError("ask_twin() is not implemented yet - replace the TODO with your code")


st.title("...")

# your chat history, sidebar button, replay loop and chat box go here
