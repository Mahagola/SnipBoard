from django.conf import settings
from django.core.validators import RegexValidator
from django.db import models

alphanumeric = RegexValidator(
    r'^[0-9a-zA-Z]*$', 'Only letters and numbers are allowed.')

# (value stored in the database, label shown to people).
# The value is the language name the Prism highlighter understands.
LANGUAGE_CHOICES = [
    ('text', 'Plain text'),
    ('markup', 'Markup'),
    ('html', 'HTML'),
    ('css', 'CSS'),
    ('clike', 'C-like'),
    ('javascript', 'JavaScript'),
    ('arduino', 'Arduino'),
    ('bash', 'Bash'),
    ('basic', 'BASIC'),
    ('c', 'C'),
    ('csharp', 'C#'),
    ('cpp', 'C++'),
    ('coffeescript', 'CoffeeScript'),
    ('cmake', 'CMake'),
    ('clojure', 'Clojure'),
    ('django', 'Django/Jinja2'),
    ('docker', 'Docker'),
    ('git', 'Git'),
    ('gml', 'GameMaker Language'),
    ('go', 'Go'),
    ('graphql', 'GraphQL'),
    ('groovy', 'Groovy'),
    ('haml', 'Haml'),
    ('http', 'HTTP'),
    ('icon', 'Icon'),
    ('java', 'Java'),
    ('javadoc', 'JavaDoc'),
    ('jsdoc', 'JSDoc'),
    ('json', 'JSON'),
    ('jsonp', 'JSONP'),
    ('json5', 'JSON5'),
    ('kotlin', 'Kotlin'),
    ('latex', 'LaTeX'),
    ('latte', 'Latte'),
    ('less', 'Less'),
    ('livescript', 'LiveScript'),
    ('lua', 'Lua'),
    ('makefile', 'Makefile'),
    ('markdown', 'Markdown'),
    ('matlab', 'MATLAB'),
    ('nginx', 'nginx'),
    ('objectivec', 'Objective-C'),
    ('opencl', 'OpenCL'),
    ('parser', 'Parser'),
    ('pascal', 'Pascal'),
    ('perl', 'Perl'),
    ('php', 'PHP'),
    ('plsql', 'PL/SQL'),
    ('powershell', 'PowerShell'),
    ('pug', 'Pug'),
    ('python', 'Python'),
    ('r', 'R'),
    ('jsx', 'React JSX'),
    ('tsx', 'React TSX'),
    ('regex', 'Regex'),
    ('ruby', 'Ruby'),
    ('rust', 'Rust'),
    ('sas', 'SAS'),
    ('sass', 'Sass (Sass)'),
    ('scss', 'Sass (Scss)'),
    ('scala', 'Scala'),
    ('sql', 'SQL'),
    ('stylus', 'Stylus'),
    ('swift', 'Swift'),
    ('twig', 'Twig'),
    ('typescript', 'TypeScript'),
    ('velocity', 'Velocity'),
    ('vim', 'vim'),
    ('visual-basic', 'Visual Basic'),
    ('wiki', 'Wiki markup'),
    ('yaml', 'YAML'),
    ('zig', 'Zig'),
]


class Snip(models.Model):
    # ForeignKey (not OneToOne) so one user can own many snippets.
    # Empty for snippets posted while logged out.
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='snips',
    )
    title = models.CharField(max_length=40, default='Untitled')
    text = models.TextField()
    link_code = models.CharField(
        max_length=8, unique=True, validators=[alphanumeric])
    lang = models.CharField(
        max_length=18, choices=LANGUAGE_CHOICES, default='text')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f'{self.link_code} : {self.text[:20]}'
