import streamlit as st

# Set up the title of your tool
st.title("🤖 JEE Analyser AI Tool")
st.write("Welcome Srimithra! Your development environment is active.")

# Create an interactive card box
with st.container():
    st.subheader("Features coming soon:")
    st.markdown("- 📈 Cutoff Rank Predictor")
    st.markdown("- 📄 Document Analysis AI")
    st.markdown("- 📝 Mock Test Reviewer")

# Add a user interactive widget box
user_name = st.text_input("Test your interface - type something here:")
if user_name:
    st.success(f"Perfect! The app read your input: Srimithra.D.V")