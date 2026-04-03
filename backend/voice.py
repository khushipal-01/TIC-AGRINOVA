import os
import uuid
import re
import speech_recognition as sr
from gtts import gTTS
from pydub import AudioSegment

AUDIO_DIR = "static/audio"
os.makedirs(AUDIO_DIR, exist_ok=True)

def detect_language(text: str) -> str:
    """Detect if the text is primarily Hindi or English."""
    # If text contains Devanagari characters, it's Hindi
    if re.search(r'[\u0900-\u097F]', text):
        return 'hi'
    # Otherwise fallback to English
    return 'en'

def convert_to_wav(input_path: str, output_path: str) -> bool:
    """Convert an arbitrary audio file to WAV using pydub."""
    try:
        audio = AudioSegment.from_file(input_path)
        audio.export(output_path, format="wav")
        return True
    except Exception as e:
        print(f"Error converting audio to wav via pydub: {e}")
        return False

def speech_to_text(audio_filepath: str):
    """Converts user audio to text supporting Hindi and English inputs."""
    r = sr.Recognizer()
    
    wav_path = audio_filepath + ".wav"
    
    # Attempt to convert to WAV (required by SpeechRecognition)
    # If it fails (e.g. ffmpeg not installed), we'll attempt with original file if it is wav-compatible.
    if not convert_to_wav(audio_filepath, wav_path):
        wav_path = audio_filepath

    try:
        with sr.AudioFile(wav_path) as source:
            r.adjust_for_ambient_noise(source)
            audio_data = r.record(source)
            
            try:
                # 'hi-IN' flawlessly processes both Hindi language and Indian English accents together
                text = r.recognize_google(audio_data, language='hi-IN')
                return text, None
            except sr.UnknownValueError:
                return None, "System could not understand the voice."
            except sr.RequestError as e:
                return None, f"Google STT Service error: {e}"
    except Exception as e:
        return None, f"File format error, unable to process audio: {e}"
    finally:
        # Cleanup temporary wav
        if wav_path != audio_filepath and os.path.exists(wav_path):
            os.remove(wav_path)

def text_to_speech(text: str, lang: str = 'hi'):
    """Converts bot text response to speech."""
    try:
        # Generate TTS using Google Text-to-Speech
        tts = gTTS(text=text, lang=lang, slow=False)
        filename = f"response_{uuid.uuid4().hex}.mp3"
        filepath = os.path.join(AUDIO_DIR, filename)
        tts.save(filepath)
        return filepath, None
    except Exception as e:
        print(f"TTS Error: {e}")
        return None, "Failed to generate AI speech."
