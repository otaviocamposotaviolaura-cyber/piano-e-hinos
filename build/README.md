# Piano & Hinos — montagem do arquivo único

O `piano-e-hinos.html` da raiz é montado a partir das partes em `build/`, nesta ordem:

```
cat build/p1.txt build/p2.txt ... build/p11.txt > piano-e-hinos.html
```

Cada parte é um pedaço contíguo do arquivo final; a numeração é a ordem. O arquivo montado tem 1.917.927 caracteres.
