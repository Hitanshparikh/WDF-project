<?php
/**
 * Simple API Endpoint for Testing AJAX
 * Made by Hitansh Parikh - 23CS054
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'weather':
        echo json_encode([
            'name' => 'Mumbai',
            'main' => [
                'temp' => rand(25, 35),
                'feels_like' => rand(28, 38),
                'humidity' => rand(60, 85),
                'pressure' => rand(1000, 1020)
            ],
            'weather' => [[
                'main' => 'Clear',
                'description' => 'clear sky',
                'icon' => '01d'
            ]],
            'wind' => [
                'speed' => rand(2, 8)
            ],
            'timestamp' => time()
        ]);
        break;
        
    case 'crypto':
        echo json_encode([
            'bitcoin' => [
                'usd' => rand(40000, 50000) + (rand(0, 99) / 100),
                'usd_24h_change' => rand(-500, 500) / 100
            ],
            'ethereum' => [
                'usd' => rand(2500, 3500) + (rand(0, 99) / 100),
                'usd_24h_change' => rand(-200, 200) / 100
            ],
            'cardano' => [
                'usd' => rand(100, 200) / 100,
                'usd_24h_change' => rand(-20, 20) / 100
            ]
        ]);
        break;
        
    case 'news':
        echo json_encode([
            'status' => 'ok',
            'articles' => [
                [
                    'title' => 'Technology Breakthrough in AI Development',
                    'description' => 'Researchers announce major advancement in artificial intelligence capabilities.',
                    'url' => '#',
                    'urlToImage' => 'https://via.placeholder.com/300x200/3b82f6/ffffff?text=AI+News',
                    'publishedAt' => date('c'),
                    'source' => ['name' => 'Tech Daily']
                ],
                [
                    'title' => 'Global Markets Show Strong Performance',
                    'description' => 'Financial markets continue upward trend with technology stocks leading gains.',
                    'url' => '#',
                    'urlToImage' => 'https://via.placeholder.com/300x200/10b981/ffffff?text=Finance',
                    'publishedAt' => date('c', time() - 3600),
                    'source' => ['name' => 'Market Watch']
                ],
                [
                    'title' => 'Climate Initiative Gains International Support',
                    'description' => 'Countries pledge increased commitment to environmental protection measures.',
                    'url' => '#',
                    'urlToImage' => 'https://via.placeholder.com/300x200/059669/ffffff?text=Environment',
                    'publishedAt' => date('c', time() - 7200),
                    'source' => ['name' => 'Green News']
                ]
            ]
        ]);
        break;
        
    case 'users':
        $query = $_GET['q'] ?? '';
        $users = [
            ['id' => 1, 'name' => 'John Doe', 'email' => 'john@example.com', 'username' => 'johndoe'],
            ['id' => 2, 'name' => 'Jane Smith', 'email' => 'jane@example.com', 'username' => 'janesmith'],
            ['id' => 3, 'name' => 'Bob Johnson', 'email' => 'bob@example.com', 'username' => 'bobjohnson'],
            ['id' => 4, 'name' => 'Alice Brown', 'email' => 'alice@example.com', 'username' => 'alicebrown'],
            ['id' => 5, 'name' => 'Charlie Wilson', 'email' => 'charlie@example.com', 'username' => 'charliewilson']
        ];
        
        if ($query) {
            $filtered = array_filter($users, function($user) use ($query) {
                return stripos($user['name'], $query) !== false || 
                       stripos($user['email'], $query) !== false ||
                       stripos($user['username'], $query) !== false;
            });
            echo json_encode(array_values($filtered));
        } else {
            echo json_encode($users);
        }
        break;
        
    case 'upload':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            // Simulate file upload
            $response = [
                'success' => true,
                'message' => 'Files uploaded successfully',
                'files' => []
            ];
            
            if (isset($_FILES['files'])) {
                foreach ($_FILES['files']['name'] as $index => $filename) {
                    $response['files'][] = [
                        'name' => $filename,
                        'size' => $_FILES['files']['size'][$index],
                        'type' => $_FILES['files']['type'][$index]
                    ];
                }
            }
            
            echo json_encode($response);
        } else {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
        }
        break;
        
    default:
        echo json_encode([
            'message' => 'AJAX API Test Endpoint',
            'timestamp' => time(),
            'available_actions' => ['weather', 'crypto', 'news', 'users', 'upload'],
            'usage' => 'Add ?action=actionname to test different endpoints'
        ]);
        break;
}
?>