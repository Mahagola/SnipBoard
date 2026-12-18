from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion

# Old stored language values -> new Prism language names.
OLD_TO_NEW = {
    'Markup': 'markup', 'CSS': 'css', 'C-like': 'clike',
    'JavaScript': 'javascript', 'Arduino': 'arduino', 'Bash': 'bash',
    'BASIC': 'basic', 'C': 'c', 'C#': 'csharp', 'Cpp': 'cpp',
    'CoffeeScript': 'coffeescript', 'CMake': 'cmake', 'Clojure': 'clojure',
    'Django/Jinja2': 'django', 'Docker': 'docker', 'Git': 'git',
    'GameMaker Language': 'gml', 'Go': 'go', 'GraphQL': 'graphql',
    'Groovy': 'groovy', 'Haml': 'haml', 'HTTP': 'http', 'Icon': 'icon',
    'Java': 'java', 'JavaDoc': 'javadoc', 'JSDoc': 'jsdoc', 'JSON': 'json',
    'JSONP': 'jsonp', 'JSON5': 'json5', 'Kotlin': 'kotlin', 'LaTeX': 'latex',
    'Latte': 'latte', 'Less': 'less', 'LiveScript': 'livescript',
    'Lua': 'lua', 'Makefile': 'makefile', 'Markdown': 'markdown',
    'MATLAB': 'matlab', 'Objective-C': 'objectivec', 'OpenCL': 'opencl',
    'Parser': 'parser', 'Pascal': 'pascal', 'Perl': 'perl', 'PHP': 'php',
    'PL/SQL': 'plsql', 'PowerShell': 'powershell', 'Pug': 'pug',
    'Python': 'python', 'R': 'r', 'React JSX': 'jsx', 'React TSX': 'tsx',
    'Regex': 'regex', 'Ruby': 'ruby', 'Rust': 'rust', 'SAS': 'sas',
    'Sass (Sass)': 'sass', 'Sass (Scss)': 'scss', 'Scala': 'scala',
    'SQL': 'sql', 'Stylus': 'stylus', 'Swift': 'swift', 'Twig': 'twig',
    'TypeScript': 'typescript', 'Velocity': 'velocity',
    'Visual Basic': 'visual-basic', 'Wiki markup': 'wiki', 'YAML': 'yaml',
    'Zig': 'zig',
}


def forwards(apps, schema_editor):
    Snip = apps.get_model('snip_app', 'Snip')
    for old, new in OLD_TO_NEW.items():
        Snip.objects.filter(lang=old).update(lang=new)


def backwards(apps, schema_editor):
    Snip = apps.get_model('snip_app', 'Snip')
    for old, new in OLD_TO_NEW.items():
        Snip.objects.filter(lang=new).update(lang=old)


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('snip_app', '0001_initial'),
    ]

    operations = [
        migrations.AlterModelOptions(
            name='snip',
            options={'ordering': ['-updated_at']},
        ),
        migrations.AlterField(
            model_name='snip',
            name='author',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name='snips', to=settings.AUTH_USER_MODEL),
        ),
        migrations.RunPython(forwards, backwards),
    ]
