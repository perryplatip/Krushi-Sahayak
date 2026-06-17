// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ApplicationTracker {
    struct Application {
        string applicationHash;
        string schemeId;
        string applicantId;
        string status;
        uint256 timestamp;
    }

    mapping(string => Application) public applications;

    event ApplicationSubmitted(string applicationId, string schemeId, string applicantId, uint256 timestamp);
    event ApplicationStatusUpdated(string applicationId, string newStatus, uint256 timestamp);

    function submitApplication(
        string calldata _applicationId,
        string calldata _applicationHash,
        string calldata _schemeId,
        string calldata _applicantId,
        string calldata _status
    ) external {
        applications[_applicationId] = Application(
            _applicationHash,
            _schemeId,
            _applicantId,
            _status,
            block.timestamp
        );
        emit ApplicationSubmitted(_applicationId, _schemeId, _applicantId, block.timestamp);
    }

    function updateApplicationStatus(string calldata _applicationId, string calldata _newStatus) external {
        applications[_applicationId].status = _newStatus;
        applications[_applicationId].timestamp = block.timestamp;
        emit ApplicationStatusUpdated(_applicationId, _newStatus, block.timestamp);
    }

    function getApplication(string calldata _applicationId)
        external
        view
        returns (string memory, string memory, string memory, string memory, uint256)
    {
        Application memory app = applications[_applicationId];
        return (app.applicationHash, app.schemeId, app.applicantId, app.status, app.timestamp);
    }
}
