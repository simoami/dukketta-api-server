///// DELETE INDEX

var params = {
    TableName: 'project',
    GlobalSecondaryIndexUpdates: [{ // optional
        "Delete": {
            "IndexName": "userId"
        }
    },
        // ... more optional indexes ...
    ],

};
dynamodb.updateTable(params, function(err, data) {
    if (err) ppJson(err); // an error occurred
    else ppJson(data); // successful response
});


///// UPDATE INDEX

var params = {
    TableName: 'project',
    "AttributeDefinitions": [
            {
                "AttributeName": "id",
                "AttributeType": "S"
            },
            {
                "AttributeName": "userId",
                "AttributeType": "S"
            },
            {
                "AttributeName": "name",
                "AttributeType": "S"
            },
            {
                "AttributeName": "description",
                "AttributeType": "S"
            },
            {
                "AttributeName": "createdAt",
                "AttributeType": "S"
            },
            {
                "AttributeName": "updatedAt",
                "AttributeType": "S"
            },
    ],
    GlobalSecondaryIndexUpdates: [{ // optional
            Create: {
                IndexName: 'userIdGlobalIndex',
                KeySchema: [
                    {
                      "AttributeName": "userId",
                      "KeyType": "HASH"
                    },
                    {
                      "AttributeName": "createdAt",
                      "KeyType": "RANGE"
                    }
                ],
                Projection: {
                    "ProjectionType": "KEYS_ONLY"
                },
                ProvisionedThroughput: {
                    ReadCapacityUnits: 5,
                    WriteCapacityUnits: 5,
                },
            },
        },
    ],

};
dynamodb.updateTable(params, function(err, data) {
    if (err) ppJson(err); // an error occurred
    else ppJson(data); // successful response
});

//// QUERY BY GLOBAL INDEX

var params = {
    TableName: 'project',
    IndexName: 'userIdGlobalIndex', // optional (if querying an index)
    KeyConditionExpression: 'userId = :value', // a string representing a constraint on the attribute
    ExpressionAttributeValues: { // a map of substitutions for all attribute values
      ':value': 'ba0f66ad-f880-4e45-a7f2-78119caedbda',
    },
    ScanIndexForward: true, // optional (true | false) defines direction of Query in the index
    Select: 'ALL_ATTRIBUTES'
};
docClient.query(params, function(err, data) {
    if (err) ppJson(err); // an error occurred
    else ppJson(data); // successful response
});


//// GET ALL USERS

var params = {
    TableName: 'user',
    Select: 'ALL_ATTRIBUTES', // optional (ALL_ATTRIBUTES | ALL_PROJECTED_ATTRIBUTES |
};
dynamodb.scan(params, function(err, data) {
    if (err) ppJson(err); // an error occurred
    else ppJson(data); // successful response
});

// SCAN FILTER

var params = {
    TableName: 'user',
    ScanFilter: {
        email: {
            ComparisonOperator: "EQ",
            AttributeValueList: ["smoujami@dukketta.com"]
        }
    },
    Select: 'ALL_ATTRIBUTES'
};
docClient.scan(params, function(err, data) {
    if (err) ppJson(err); // an error occurred
    else ppJson(data); // successful response
});

// DELETE ITEM
var params = {
    TableName: 'project',
    Key: {
        id: "97c6068b-9ad2-493e-9a22-b182b5406b54",
    },
    ReturnValues: 'ALL_OLD'
};
docClient.delete(params, function(err, data) {
    if (err) ppJson(err); // an error occurred
    else ppJson(data); // successful response
});

// CREATE ITEM

var params = {
  "TableName": "project",
  "ReturnConsumedCapacity": "TOTAL",
  "ConditionExpression": "attribute_not_exists(id)",
  "Item": {
    "id": "e5eef58b-164a-4346-91d0-4b725a1e7397",
    "name": "Test",
    "userId": "ba0f66ad-f880-4e45-a7f2-78119caedbda",
    "createdAt": 1527971855562,
    "createdBy": "ba0f66ad-f880-4e45-a7f2-78119caedbda"
  }
};
docClient.put(params, function(err, data) {
    if (err) ppJson(err); // an error occurred
    else ppJson(data); // successful response
});
