const SUBJECT_CATEGORY = {
  HTML: 'Web Development',
  CSS: 'Web Development',
  JavaScript: 'Web Development',
  React: 'Web Development',
  Angular: 'Web Development',
  TypeScript: 'Web Development',
  'Node.js': 'Backend',
  'Express.js': 'Backend',
  Java: 'Backend',
  Python: 'Backend',
  C: 'Backend',
  'C++': 'Backend',
  MongoDB: 'Database',
  MySQL: 'Database',
  DSA: 'DSA',
  'Data Structures': 'DSA',
  Algorithms: 'DSA',
  'Machine Learning': 'Machine Learning',
  'Data Analytics': 'Machine Learning',
  'Git & GitHub': 'DevOps',
};

const q = (question, options, correctAnswer, explanation) => ({
  question,
  options: options.map((text) => ({ text })),
  correctAnswer,
  explanation,
});

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const BANKS = {
  HTML: [
    q('What does HTML stand for?', ['HyperText Markup Language', 'HighText Machine Language', 'Hyperlink and Text Markup Language', 'Home Tool Markup Language'], 0, 'HTML is HyperText Markup Language, used to structure web pages.'),
    q('Which tag creates a hyperlink?', ['<a>', '<link>', '<href>', '<url>'], 0, 'The <a> tag with href creates a hyperlink.'),
    q('Which attribute specifies an image source?', ['src', 'href', 'alt', 'link'], 0, 'The src attribute points to the image file.'),
    q('Which tag defines the largest heading?', ['<h1>', '<h6>', '<head>', '<heading>'], 0, '<h1> is the highest heading level.'),
    q('Which tag is used for a line break?', ['<br>', '<lb>', '<break>', '<nl>'], 0, '<br> inserts a line break.'),
    q('HTML comments start with?', ['<!--', '//', '/*', '#'], 0, 'HTML comments use <!-- ... -->.'),
    q('Which tag defines an unordered list?', ['<ul>', '<ol>', '<li>', '<list>'], 0, '<ul> is an unordered list.'),
    q('The <title> tag belongs in the?', ['<head>', '<body>', '<footer>', '<header>'], 0, 'The document title lives in <head>.'),
    q('Which input type hides typed characters?', ['password', 'hidden', 'text', 'secure'], 0, 'type="password" masks input.'),
    q('Which attribute makes a field required?', ['required', 'mandatory', 'validate', 'need'], 0, 'The required attribute enforces a value.'),
  ],
  CSS: [
    q('What does CSS stand for?', ['Cascading Style Sheets', 'Computer Style Sheets', 'Creative Style System', 'Colorful Style Sheets'], 0, 'CSS is Cascading Style Sheets.'),
    q('Which property changes text color?', ['color', 'font-color', 'text-color', 'foreground'], 0, 'color sets text color.'),
    q('How do you select an element with id "hero"?', ['#hero', '.hero', 'hero', '*hero'], 0, 'IDs are selected with #.'),
    q('Which property sets the space inside a box?', ['padding', 'margin', 'border', 'gap'], 0, 'Padding is inner spacing.'),
    q('flexbox main axis is controlled by?', ['justify-content', 'align-items', 'float', 'z-index'], 0, 'justify-content aligns along the main axis.'),
    q('Which unit is relative to the root font size?', ['rem', 'em', 'px', 'pt'], 0, 'rem is relative to the html/root font size.'),
    q('position: absolute is positioned relative to?', ['nearest positioned ancestor', 'the viewport always', 'the next sibling', 'the body only'], 0, 'Absolute positioning uses the nearest positioned ancestor.'),
    q('Which property creates rounded corners?', ['border-radius', 'corner-radius', 'round', 'border-curve'], 0, 'border-radius rounds corners.'),
    q('How do you make a grid with 3 equal columns?', ['grid-template-columns: 1fr 1fr 1fr', 'columns: 3', 'flex: 3', 'grid-columns: 3'], 0, 'Three 1fr tracks create equal columns.'),
    q('Which pseudo-class styles a hovered link?', [':hover', ':active', ':visited', ':focus'], 0, ':hover applies while the pointer is over the element.'),
  ],
  JavaScript: [
    q('Which keyword declares a block-scoped variable?', ['let', 'var', 'const var', 'define'], 0, 'let (and const) are block-scoped.'),
    q('What is the result of typeof null?', ['object', 'null', 'undefined', 'number'], 0, 'typeof null is a historical quirk and returns "object".'),
    q('Which method adds an item to the end of an array?', ['push', 'pop', 'shift', 'unshift'], 0, 'push appends to the end.'),
    q('=== compares?', ['value and type', 'value only', 'memory address only', 'length only'], 0, 'Strict equality checks value and type.'),
    q('JSON.parse is used to?', ['convert a JSON string to an object', 'convert an object to a string', 'validate HTML', 'clone a function'], 0, 'JSON.parse deserializes JSON text.'),
    q('Which keyword pauses an async function?', ['await', 'yield wait', 'pause', 'sleep'], 0, 'await waits for a Promise inside async functions.'),
    q('Array.map returns?', ['a new array', 'the same array mutated', 'undefined', 'a string'], 0, 'map always returns a new array.'),
    q('Which is NOT a primitive type?', ['object', 'string', 'boolean', 'symbol'], 0, 'object is not a primitive.'),
    q('setTimeout(fn, 0) runs fn?', ['after the current call stack clears', 'immediately before anything else', 'never', 'in a web worker only'], 0, 'It is queued as a macrotask.'),
    q('Which operator is used for optional chaining?', ['?.', '??', '::', '=>'], 0, '?. safely accesses nested properties.'),
  ],
  React: [
    q('What hook stores component state?', ['useState', 'useRef', 'useMemo', 'useId'], 0, 'useState holds reactive state.'),
    q('JSX must return?', ['a single parent node (or fragment)', 'multiple adjacent roots without a wrapper', 'only <div>', 'HTML files'], 0, 'Return one root or <>...</>.'),
    q('Props in React are?', ['read-only from the child', 'writable by the child', 'always strings', 'global variables'], 0, 'Props flow down and should not be mutated.'),
    q('useEffect runs after?', ['render', 'JSX parse', 'CSS load', 'constructor only'], 0, 'Effects run after paint/render.'),
    q('Which hook caches a computed value?', ['useMemo', 'useCallback', 'useState', 'useContext'], 0, 'useMemo memoizes a value.'),
    q('Keys in lists help React?', ['identify items across renders', 'style items', 'sort arrays', 'fetch APIs'], 0, 'Stable keys improve reconciliation.'),
    q('Controlled inputs use?', ['value + onChange', 'defaultValue only', 'innerHTML', 'ref.current always'], 0, 'Controlled components keep value in state.'),
    q('Context is used to?', ['share data without prop drilling', 'replace Redux always', 'style components', 'call APIs'], 0, 'Context provides values down the tree.'),
    q('React Router <Link> navigates without?', ['full page reload', 'changing the URL', 'history', 'the current route'], 0, 'Client-side navigation avoids reload.'),
    q('Which is the default way to lift state?', ['pass callbacks to children', 'use global window', 'mutate parent from child', 'localStorage only'], 0, 'Children call parent setters via props.'),
  ],
  'Node.js': [
    q('Node.js is primarily used for?', ['server-side JavaScript', 'mobile UI', 'CSS compilation only', 'GPU rendering'], 0, 'Node runs JS on the server.'),
    q('Which module creates an HTTP server?', ['http', 'fs', 'path', 'os'], 0, 'The http module serves requests.'),
    q('npm stands for?', ['Node Package Manager', 'New Project Maker', 'Network Port Mapper', 'Node Process Monitor'], 0, 'npm is Node Package Manager.'),
    q('process.env reads?', ['environment variables', 'CPU usage', 'file contents', 'cookies'], 0, 'Environment variables live on process.env.'),
    q('Which is non-blocking I/O?', ['async fs.readFile', 'fs.readFileSync', 'while(true)', 'Thread.sleep'], 0, 'Async APIs do not block the event loop.'),
    q('module.exports is used to?', ['export values from a file', 'import CSS', 'start nodemon', 'define HTML'], 0, 'CommonJS exports via module.exports.'),
    q('Which file lists dependencies?', ['package.json', 'node.exe', 'index.html', '.gitignore'], 0, 'package.json declares dependencies.'),
    q('__dirname is?', ['the current module directory', 'the project root always', 'C:\\Windows', 'the request URL'], 0, '__dirname is the folder of the current file.'),
    q('Express is a?', ['web framework for Node', 'database', 'CSS preprocessor', 'browser'], 0, 'Express is a Node web framework.'),
    q('Which method sends JSON in Express?', ['res.json', 'res.html', 'res.file', 'res.cookie only'], 0, 'res.json serializes and sends JSON.'),
  ],
  'Express.js': [
    q('app.get("/x") handles?', ['GET requests to /x', 'all methods to /x', 'POST only', 'static files only'], 0, 'app.get registers a GET route.'),
    q('Middleware functions receive?', ['req, res, next', 'only res', 'window, document', 'sql, row'], 0, 'Express middleware is (req, res, next).'),
    q('express.json() parses?', ['JSON request bodies', 'multipart files', 'cookies', 'query strings only'], 0, 'It parses application/json bodies.'),
    q('res.status(404).send() sets?', ['HTTP status then body', 'only a cookie', 'a redirect', 'CORS headers only'], 0, 'status() sets the code, send() writes the body.'),
    q('Router() is used to?', ['group routes', 'connect MongoDB', 'compile JSX', 'hash passwords'], 0, 'express.Router() modularizes routes.'),
    q('A 401 status typically means?', ['unauthorized', 'not found', 'server error', 'created'], 0, '401 means authentication is required/failed.'),
    q('app.use("/api", router) mounts the router at?', ['/api', '/', '/router', '/use'], 0, 'The path prefix is /api.'),
    q('next(err) in middleware?', ['forwards to error handler', 'ends the process', 'retries the request', 'clears cookies'], 0, 'Passing an error skips to error middleware.'),
    q('Which is a valid path param?', ['/users/:id', '/users/#id', '/users/{*}', '/users?id'], 0, ':id defines a route parameter.'),
    q('Helmet is commonly used for?', ['HTTP security headers', 'templating', 'file upload', 'cron jobs'], 0, 'Helmet sets security-related headers.'),
  ],
  MongoDB: [
    q('MongoDB stores data as?', ['BSON documents', 'CSV rows only', 'XML nodes', 'fixed tables only'], 0, 'Documents are BSON (binary JSON).'),
    q('find() returns?', ['a cursor / matching documents', 'a single string', 'SQL result set', 'indexes only'], 0, 'find queries a collection.'),
    q('Which field is the default primary key?', ['_id', 'id', 'pk', 'key'], 0, 'MongoDB uses _id.'),
    q('Mongoose is a?', ['ODM for MongoDB', 'SQL engine', 'React hook', 'CSS library'], 0, 'Mongoose models MongoDB in Node.'),
    q('An index improves?', ['query speed', 'document size', 'replication lag always', 'JWT expiry'], 0, 'Indexes speed lookups.'),
    q('populate() is used to?', ['join referenced documents', 'drop a collection', 'create a user', 'hash a password'], 0, 'populate fills refs.'),
    q('$gt in a query means?', ['greater than', 'group by', 'get type', 'grant'], 0, '$gt is greater than.'),
    q('A collection is similar to a SQL?', ['table', 'database', 'column', 'trigger'], 0, 'Collections hold documents like tables hold rows.'),
    q('ObjectId is typically?', ['12 bytes / 24 hex chars', 'a UUID v1 only', 'an integer autoincrement', 'an email'], 0, 'Default _id is an ObjectId.'),
    q('MongoDB Atlas is?', ['a managed cloud MongoDB', 'a CSS framework', 'an ORM for MySQL', 'a Linux distro'], 0, 'Atlas is MongoDB’s cloud service.'),
  ],
  MySQL: [
    q('SQL SELECT is used to?', ['read rows', 'delete a database always', 'create users only', 'start a server'], 0, 'SELECT retrieves data.'),
    q('PRIMARY KEY uniquely identifies?', ['a row', 'a column type', 'an index type only', 'a view'], 0, 'Primary keys uniquely identify rows.'),
    q('JOIN combines rows from?', ['two or more tables', 'two databases only', 'CSV files only', 'JSON files only'], 0, 'JOIN links related tables.'),
    q('WHERE filters?', ['rows', 'column names', 'indexes', 'users'], 0, 'WHERE restricts which rows are returned.'),
    q('VARCHAR stores?', ['variable-length strings', 'only integers', 'only dates', 'binary images only'], 0, 'VARCHAR is a variable-length string.'),
    q('FOREIGN KEY enforces?', ['referential integrity', 'password strength', 'SSL', 'JSON schema'], 0, 'FKs keep related rows valid.'),
    q('COUNT(*) returns?', ['number of rows', 'sum of a column', 'average', 'max id'], 0, 'COUNT(*) counts rows.'),
    q('ORDER BY sorts?', ['result rows', 'table files on disk always', 'connections', 'users'], 0, 'ORDER BY sorts the result set.'),
    q('NULL means?', ['unknown / missing value', 'zero', 'empty string', 'false'], 0, 'NULL is unknown, not zero.'),
    q('Which statement inserts a row?', ['INSERT INTO', 'ADD ROW', 'PUT TABLE', 'CREATE ROW'], 0, 'INSERT INTO adds rows.'),
  ],
  Java: [
    q('Java is primarily?', ['object-oriented', 'markup-only', 'a CSS dialect', 'a database'], 0, 'Java is an OOP language.'),
    q('JVM stands for?', ['Java Virtual Machine', 'Java Variable Method', 'Just Virtual Memory', 'Joint Vendor Module'], 0, 'The JVM runs bytecode.'),
    q('Which keyword inherits a class?', ['extends', 'implements', 'inherits', 'uses'], 0, 'extends is used for class inheritance.'),
    q('int is a?', ['primitive type', 'class', 'interface', 'annotation'], 0, 'int is a primitive.'),
    q('ArrayList is in package?', ['java.util', 'java.lang.io', 'javax.swing', 'java.net'], 0, 'ArrayList lives in java.util.'),
    q('Which access modifier is most restrictive?', ['private', 'public', 'protected', 'default'], 0, 'private is class-only.'),
    q('equals() should be overridden with?', ['hashCode()', 'toString() only', 'clone()', 'wait()'], 0, 'equals and hashCode must stay consistent.'),
    q('A constructor has?', ['the class name and no return type', 'return type void required', 'static always', 'the name init'], 0, 'Constructors share the class name.'),
    q('interface methods are by default?', ['public abstract (historically)', 'private final', 'protected static', 'native'], 0, 'Classic interface methods are public abstract.'),
    q('try/catch is used for?', ['exception handling', 'loops', 'inheritance', 'packaging'], 0, 'try/catch handles exceptions.'),
  ],
  Python: [
    q('Which keyword defines a function?', ['def', 'func', 'function', 'lambda only'], 0, 'def defines a function.'),
    q('Python lists are?', ['mutable', 'immutable', 'primitive', 'fixed length only'], 0, 'Lists can be changed in place.'),
    q('Tuples use which brackets typically?', ['()', '[]', '{}', '<>'], 0, 'Tuples are written with parentheses.'),
    q('len("hi") returns?', ['2', '1', '3', '0'], 0, 'len counts characters.'),
    q('Which creates a virtual environment (modern)?', ['python -m venv env', 'pip env', 'npm venv', 'conda.html'], 0, 'venv is the standard library tool.'),
    q('dict keys must be?', ['hashable', 'lists', 'sets', 'dicts'], 0, 'Keys must be hashable.'),
    q('PEP 8 is?', ['the style guide', 'a compiler', 'a web server', 'a database'], 0, 'PEP 8 is Python’s style guide.'),
    q('__init__ is?', ['the constructor', 'a destructor only', 'a module loader', 'a decorator for classmethods only'], 0, '__init__ initializes instances.'),
    q('Which keyword skips the rest of a loop iteration?', ['continue', 'break', 'pass', 'skip'], 0, 'continue goes to the next iteration.'),
    q('pip is used to?', ['install packages', 'compile C', 'run nginx', 'format CSS'], 0, 'pip installs Python packages.'),
  ],
  C: [
    q('Which header is needed for printf?', ['stdio.h', 'stdlib.h', 'string.h', 'math.h'], 0, 'printf is declared in stdio.h.'),
    q('int typically stores?', ['integers', 'floating text', 'classes', 'HTML'], 0, 'int is an integer type.'),
    q('&x yields?', ['the address of x', 'the value of x squared', 'a copy of x always on heap', 'NULL'], 0, '& is the address-of operator.'),
    q('malloc allocates memory on the?', ['heap', 'stack only', 'GPU', 'BIOS'], 0, 'malloc uses the heap.'),
    q('A pointer holds?', ['a memory address', 'only floats', 'a class name', 'a file lock'], 0, 'Pointers store addresses.'),
    q('== compares?', ['values', 'types only', 'file names', 'threads'], 0, '== compares values (for scalars).'),
    q('Which loop checks the condition first?', ['while', 'do-while', 'goto', 'switch'], 0, 'while is pre-test.'),
    q('NULL pointer means?', ['it points nowhere', 'it points to 0th array always', 'it is uninitialized int', 'it is a char'], 0, 'NULL is an empty pointer.'),
    q('sizeof(char) is typically?', ['1', '2', '4', '8'], 0, 'char is 1 byte.'),
    q('Comments in C can use?', ['/* */', '<!-- -->', '#', '/// only in HTML'], 0, 'C supports /* */ and //.'),
  ],
  'C++': [
    q('C++ supports?', ['classes and objects', 'only assembly', 'only SQL', 'only markup'], 0, 'C++ is a multi-paradigm OOP language.'),
    q('cout is in namespace?', ['std', 'io', 'cpp', 'sys'], 0, 'Standard streams live in std.'),
    q('new allocates on the?', ['heap', 'stack only', 'ROM', 'GPU'], 0, 'new uses dynamic storage.'),
    q('A destructor name starts with?', ['~', '!', '#', 'delete'], 0, 'Destructors are ~ClassName.'),
    q('STL vector is a?', ['dynamic array', 'linked list always', 'hash map', 'tree'], 0, 'std::vector is a dynamic array.'),
    q('virtual functions enable?', ['runtime polymorphism', 'macros', 'garbage collection always', 'HTTP'], 0, 'virtual enables dynamic dispatch.'),
    q('references are declared with?', ['&', '*', '%', '@'], 0, 'T& is a reference.'),
    q('nullptr represents?', ['a null pointer', 'integer 0 only in C', 'NaN', 'EOF'], 0, 'nullptr is the typed null pointer.'),
    q('header guards prevent?', ['multiple inclusion', 'stack overflow always', 'data races always', 'template errors always'], 0, 'Include guards stop duplicate definitions.'),
    q('map typically stores?', ['key-value pairs', 'only keys', 'pixels', 'threads'], 0, 'std::map is an associative container.'),
  ],
  DSA: [
    q('A stack follows?', ['LIFO', 'FIFO', 'random', 'priority only'], 0, 'Stack is Last In First Out.'),
    q('A queue follows?', ['FIFO', 'LIFO', 'LRU always', 'sorted order always'], 0, 'Queue is First In First Out.'),
    q('Binary search requires?', ['a sorted array', 'a hash map', 'a graph', 'unsorted data'], 0, 'Binary search needs sorted input.'),
    q('Time complexity of binary search is?', ['O(log n)', 'O(n)', 'O(n^2)', 'O(1) always'], 0, 'It halves the search space each step.'),
    q('A linked list node typically stores?', ['data and next pointer', 'only an index', 'a hash', 'a file path'], 0, 'Singly linked nodes have data + next.'),
    q('BFS uses a?', ['queue', 'stack only', 'min-heap only', 'hash of hashes only'], 0, 'Breadth-first search uses a queue.'),
    q('DFS can use a?', ['stack / recursion', 'only a queue', 'only a heap', 'a CSS grid'], 0, 'Depth-first search uses a stack.'),
    q('A complete binary tree of n nodes has height about?', ['log n', 'n', 'n^2', '1'], 0, 'Height is logarithmic.'),
    q('Hash tables average lookup is?', ['O(1)', 'O(n log n)', 'O(n^2)', 'O(n!)'], 0, 'Average case lookup is constant time.'),
    q('Which structure is best for undo?', ['stack', 'queue', 'set', 'matrix'], 0, 'Undo is naturally a stack.'),
  ],
  Algorithms: [
    q('Bubble sort worst case is?', ['O(n^2)', 'O(n)', 'O(log n)', 'O(1)'], 0, 'Nested loops give quadratic time.'),
    q('Merge sort extra space is typically?', ['O(n)', 'O(1) always', 'O(n^3)', 'O(log log n)'], 0, 'It needs a temporary array.'),
    q('Dijkstra finds?', ['shortest paths with non-negative weights', 'MST only', 'maximum flow only', 'string matches'], 0, 'Dijkstra is shortest path for non-negative weights.'),
    q('Greedy algorithms make?', ['locally optimal choices', 'random choices only', 'exhaustive search always', 'no choices'], 0, 'Greedy picks the best local option.'),
    q('Dynamic programming stores?', ['subproblem results', 'only recursion stacks', 'GPU shaders', 'CSS rules'], 0, 'DP memoizes overlapping subproblems.'),
    q('Quicksort pivot affects?', ['performance', 'correctness always failing', 'memory leaks', 'HTTP codes'], 0, 'Bad pivots degrade to O(n^2).'),
    q('Big-O describes?', ['upper bound of growth', 'exact milliseconds', 'RAM vendor', 'CPU brand'], 0, 'Big-O is an asymptotic upper bound.'),
    q('A stable sort keeps?', ['equal keys’ original order', 'the array reversed', 'only unique keys', 'indexes as values'], 0, 'Stability preserves relative order of ties.'),
    q('Binary heap is used in?', ['priority queues', 'CSS flex', 'DNS', 'JWT'], 0, 'Heaps implement priority queues.'),
    q('Recursion needs?', ['a base case', 'a GPU', 'SQL', 'CSS'], 0, 'Without a base case recursion never ends.'),
  ],
  'Machine Learning': [
    q('Supervised learning uses?', ['labelled data', 'no data', 'only images of cats unlabelled always', 'HTML tags'], 0, 'Supervised models learn from labels.'),
    q('Overfitting means the model?', ['fits training data too closely', 'never trains', 'has zero parameters', 'cannot predict the train set'], 0, 'Overfit models fail to generalise.'),
    q('A confusion matrix shows?', ['classification outcomes', 'CPU heat', 'CSS errors', 'git diffs'], 0, 'It tabulates TP/FP/TN/FN.'),
    q('Gradient descent minimises?', ['a loss function', 'the dataset size always', 'HTML size', 'latency only'], 0, 'It walks downhill on the loss surface.'),
    q('Train/test split helps?', ['estimate generalisation', 'encrypt data', 'style pages', 'hash passwords'], 0, 'Held-out data estimates real performance.'),
    q('Feature scaling is important for?', ['distance-based models', 'decision stumps never', 'HTML parsers', 'git merge'], 0, 'KNN/SVM etc. are sensitive to scale.'),
    q('A neural network layer computes?', ['weighted combinations + activation', 'SQL joins', 'DNS lookups', 'CSS media queries'], 0, 'Dense layers apply weights then nonlinearities.'),
    q('Precision is?', ['TP / (TP+FP)', 'TP / (TP+FN)', 'TN / all', 'accuracy squared'], 0, 'Precision is positive predictive value.'),
    q('Recall is?', ['TP / (TP+FN)', 'FP / TN', 'accuracy', 'F1 minus 1'], 0, 'Recall is sensitivity.'),
    q('k in k-NN is?', ['number of neighbours', 'number of classes always', 'learning rate', 'epochs'], 0, 'k is how many neighbours vote.'),
  ],
  'Data Analytics': [
    q('A histogram shows?', ['distribution of a numeric variable', 'network topology', 'CSS grids', 'git branches'], 0, 'Histograms bin numeric data.'),
    q('Mean is the?', ['average', 'middle value always', 'most frequent value', 'range'], 0, 'Mean is the arithmetic average.'),
    q('Median is better when data has?', ['outliers', 'no numbers', 'only categories', 'missing SQL'], 0, 'Median is robust to outliers.'),
    q('ETL stands for?', ['Extract Transform Load', 'Edit Test Launch', 'Event Time Log', 'Encode Transfer Link'], 0, 'ETL is a data pipeline pattern.'),
    q('A dashboard typically contains?', ['charts and KPIs', 'only raw hex dumps', 'CSS resets', 'JWT secrets'], 0, 'Dashboards visualise metrics.'),
    q('Correlation near 0 means?', ['little linear relationship', 'perfect causation', 'identical columns', 'a bug'], 0, 'r≈0 is weak linear correlation.'),
    q('SQL GROUP BY is used to?', ['aggregate per category', 'sort files', 'create indexes only', 'drop tables'], 0, 'GROUP BY computes aggregates per group.'),
    q('Outliers are?', ['extreme unusual values', 'column names', 'primary keys', 'CSS classes'], 0, 'Outliers lie far from other points.'),
    q('A KPI is a?', ['key performance indicator', 'python iterator', 'packet inspector', 'kernel patch'], 0, 'KPIs track business performance.'),
    q('Data cleaning includes?', ['handling missing values', 'training GANs only', 'writing CSS', 'compiling C'], 0, 'Cleaning prepares data for analysis.'),
  ],
  Angular: [
    q('Angular components are decorated with?', ['@Component', '@NgModule only', '@Inject always', '@Pipe only'], 0, '@Component marks a component.'),
    q('ngFor is used to?', ['repeat a template', 'style CSS', 'call HTTP', 'lazy-load modules only'], 0, '*ngFor repeats elements.'),
    q('Services are often provided in?', ['root or a module', 'index.html only', 'CSS files', 'SQL'], 0, 'providedIn: "root" is common.'),
    q('Angular uses?', ['TypeScript by default', 'only PHP', 'only Python', 'only CSS'], 0, 'Angular is TS-first.'),
    q('Two-way binding uses?', ['[(ngModel)]', '{{ }} only', '[style] only', '*ngIf only'], 0, 'Banana-in-a-box is two-way binding.'),
    q('HttpClient lives in?', ['HttpClientModule / provideHttpClient', 'FormsModule only', 'RouterModule', 'CommonModule only'], 0, 'HTTP is a separate provider.'),
    q('A pipe transforms?', ['displayed values', 'routes only', 'NgRx stores only', 'CSS variables'], 0, 'Pipes format values in templates.'),
    q('ngOnInit runs?', ['after inputs are set', 'before the constructor', 'after destroy', 'only on hover'], 0, 'ngOnInit is the init lifecycle hook.'),
    q('Lazy loading loads?', ['feature modules on demand', 'the whole app twice', 'node_modules in the browser', 'SQL dumps'], 0, 'Lazy routes load chunks later.'),
    q('RxJS Observable is used for?', ['async streams', 'CSS animations only', 'file locking', 'DNS'], 0, 'Angular HTTP returns Observables.'),
  ],
  TypeScript: [
    q('TypeScript compiles to?', ['JavaScript', 'Java bytecode', 'C++', 'SQL'], 0, 'tsc emits JavaScript.'),
    q('interface describes?', ['object shapes', 'CSS rules', 'SQL tables only', 'GPU shaders'], 0, 'Interfaces type object structures.'),
    q('?: in a property means?', ['optional', 'nullable only in C#', 'private', 'readonly'], 0, '? marks optional properties.'),
    q('any disables?', ['type checking for that value', 'runtime JS', 'npm', 'the compiler entirely'], 0, 'any opts out of checking.'),
    q('enum is used for?', ['named constant sets', 'CSS colors only', 'HTML tags', 'Mongo indexes'], 0, 'Enums name a set of constants.'),
    q('generic Array<T> means?', ['an array of T', 'a tuple of 2', 'a map', 'a class T'], 0, 'T is the element type.'),
    q('readonly prevents?', ['reassignment', 'reading', 'JSON parse', 'imports'], 0, 'readonly properties cannot be reassigned.'),
    q('as is used for?', ['type assertion', 'runtime cast in JVM', 'CSS', 'SQL alias only'], 0, 'as asserts a type.'),
    q('tsconfig.json configures?', ['the TypeScript compiler', 'nginx', 'MongoDB', 'Docker Swarm'], 0, 'Compiler options live in tsconfig.'),
    q('unknown is safer than any because?', ['you must narrow before use', 'it is faster', 'it compiles to C', 'it removes JS'], 0, 'unknown requires type guards.'),
  ],
  'Git & GitHub': [
    q('git clone copies?', ['a remote repository locally', 'only README', 'npm packages', 'the OS'], 0, 'clone duplicates a repo.'),
    q('git commit records?', ['a snapshot of staged changes', 'the entire hard disk', 'npm cache', 'CSS'], 0, 'Commits snapshot the index.'),
    q('git push uploads commits to?', ['a remote', 'localhost only', 'the browser cache', 'MongoDB'], 0, 'push sends commits to origin etc.'),
    q('A pull request is used to?', ['propose merging a branch', 'delete GitHub', 'compile Java', 'restart nginx'], 0, 'PRs request a merge review.'),
    q('git branch -d deletes a?', ['local branch', 'remote always without flags', 'commit history of main', 'user account'], 0, '-d deletes a merged local branch.'),
    q('.gitignore lists?', ['untracked files to skip', 'contributors', 'npm scripts', 'CSS classes'], 0, 'Ignored files are not added.'),
    q('HEAD usually points to?', ['the current commit/branch', 'origin/main always', 'the first commit', 'GitHub Issues'], 0, 'HEAD is the current snapshot pointer.'),
    q('git merge combines?', ['histories of branches', 'CSS files only', 'SQL tables', 'Docker images'], 0, 'merge joins branch histories.'),
    q('A conflict happens when?', ['both sides changed the same lines', 'you pull fast-forward', 'you clone', 'you git status'], 0, 'Overlapping edits cause conflicts.'),
    q('GitHub Actions run?', ['CI workflows', 'Mongo queries', 'CSS linters only always', 'office printers'], 0, 'Actions automate CI/CD.'),
  ],
};

BANKS['Data Structures'] = BANKS.DSA;
BANKS.Interview = [
  q('STAR in interviews stands for?', ['Situation Task Action Result', 'Start Talk Answer Repeat', 'Skill Test And Review', 'Stop Think Act Rest'], 0, 'STAR is a structured answer format.'),
  q('A behavioural question usually starts with?', ['Tell me about a time', 'What is 2+2', 'Define REST only', 'Write CSS'], 0, 'Behavioural prompts ask for past examples.'),
  q('When you do not know an answer you should?', ['be honest and reason aloud', 'invent facts', 'stay silent', 'change the topic to salary only'], 0, 'Interviewers value honest structured thinking.'),
  q('A good closing question is about?', ['the team, role, or next steps', 'the interviewer’s personal life', 'unrelated politics', 'nothing'], 0, 'Ask informed questions about the work.'),
  q('Body language in interviews should be?', ['attentive and professional', 'distracted', 'aggressive', 'absent'], 0, 'Presence and professionalism matter.'),
];

const GENERIC = [
  q('HTTP 200 means?', ['OK / success', 'not found', 'server error', 'redirect'], 0, '200 is a successful response.'),
  q('HTTP 404 means?', ['resource not found', 'success', 'unauthorized', 'created'], 0, '404 is missing resource.'),
  q('HTTPS adds?', ['TLS encryption', 'faster CSS', 'a new SQL dialect', 'offline mode'], 0, 'HTTPS is HTTP over TLS.'),
  q('REST APIs typically use?', ['HTTP verbs and resources', 'FTP only', 'SMTP only', 'ICMP only'], 0, 'REST maps resources to HTTP.'),
  q('JSON is?', ['a data interchange format', 'a database', 'a CSS unit', 'a CPU'], 0, 'JSON is JavaScript Object Notation.'),
  q('An IDE is used to?', ['write and debug code', 'host DNS', 'print paper', 'design chips only'], 0, 'IDEs support development.'),
  q('Unit tests verify?', ['small pieces of code', 'the whole production cluster', 'network cables', 'user salaries'], 0, 'Unit tests target functions/modules.'),
  q('CI stands for?', ['Continuous Integration', 'Code Interface', 'Core Interrupt', 'Cache Index'], 0, 'CI merges and tests frequently.'),
  q('A 500 status is?', ['server error', 'OK', 'not found', 'forbidden'], 0, '5xx are server errors.'),
  q('localhost typically refers to?', ['the local machine', 'a remote CDN', 'Google DNS', 'the printer'], 0, 'localhost is the loopback host.'),
];

const difficultyPrefix = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const synthesizeExtras = (subject, difficulty, need) => {
  const extras = [];
  const topics = [
    'syntax', 'best practices', 'debugging', 'performance', 'security',
    'testing', 'architecture', 'tooling', 'memory', 'concurrency',
    'error handling', 'APIs', 'data modelling', 'deployment', 'code review',
  ];
  for (let i = 0; extras.length < need; i += 1) {
    const topic = topics[i % topics.length];
    const n = i + 1;
    extras.push(q(
      `${difficultyPrefix[difficulty] || 'Practice'}: which statement about ${subject} ${topic} is most accurate? (${n})`,
      [
        `${subject} ${topic} should be applied with clear requirements, tests, and reviews.`,
        `${subject} ${topic} can be ignored in production systems.`,
        `${subject} ${topic} is only relevant to CSS files.`,
        `${subject} ${topic} replaces the need for documentation entirely.`,
      ],
      0,
      `Solid ${subject} work treats ${topic} as a first-class concern, not an afterthought.`
    ));
  }
  return extras;
};

const normalizeQuestions = (questions) => {
  const out = [];
  const seen = new Set();
  for (const item of questions || []) {
    const question = String(item?.question || '').trim();
    if (!question) continue;
    let options = Array.isArray(item.options) ? item.options.map((o) => (typeof o === 'string' ? o : o?.text)).filter(Boolean) : [];
    if (options.length < 2) continue;
    options = options.slice(0, 6);
    while (options.length < 2) options.push('None of the above');
    let correct = Number(item.correctAnswer);
    if (!Number.isInteger(correct) || correct < 0 || correct >= options.length) correct = 0;
    const key = question.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      question,
      options: options.map((text) => ({ text: String(text).trim() })),
      correctAnswer: correct,
      explanation: String(item.explanation || '').trim(),
    });
    if (out.length >= 50) break;
  }
  return out;
};

const generateLocalQuiz = ({ subject, difficulty = 'beginner', numberOfQuestions = 10 }) => {
  const count = Math.min(50, Math.max(1, Number(numberOfQuestions) || 10));
  const key = Object.keys(BANKS).find((k) => k.toLowerCase() === String(subject).toLowerCase()) || subject;
  const bank = BANKS[key] || BANKS[subject] || [];
  let pool = normalizeQuestions([...bank, ...GENERIC, ...(BANKS.Interview || [])]);
  if (pool.length < count) {
    pool = [...pool, ...synthesizeExtras(subject, difficulty, count - pool.length)];
  }
  const questions = shuffle(pool).slice(0, count);
  return {
    title: `${subject} ${difficulty} Quiz`,
    description: `Practice quiz on ${subject} (${difficulty}). Review every question before publishing — AI suggestions never grade candidates by themselves.`,
    questions: normalizeQuestions(questions).slice(0, count),
  };
};

const mapCategory = (subject, fallback = 'Interview') => SUBJECT_CATEGORY[subject] || fallback;

module.exports = { generateLocalQuiz, normalizeQuestions, mapCategory, SUBJECT_CATEGORY };
