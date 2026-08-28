# backend/app/utils/logger.py
import logging

def get_logger(name: str = 'topworx') -> logging.Logger:
    logger = logging.getLogger(name)
    if not logger.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s'))
        logger.addHandler(handler)
        logger.setLevel(logging.INFO)
    return logger

logger = get_logger('topworx')


# Alias for backward compatibility
setup_logger = get_logger

