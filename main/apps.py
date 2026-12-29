from django.apps import AppConfig
from django.db.backends.signals import connection_created

def enable_fk(sender, connection, **kwargs):
    if connection.vendor == 'sqlite':
        connection.cursor().execute("PRAGMA foreign_keys=ON;")

class MainConfig(AppConfig):
    name = 'main'
    def ready(self):
        connection_created.connect(enable_fk)